import { randomBytes } from "node:crypto";
import { calendarDateIst, stamp } from "./time.js";

const CODE_ALPHABET = "abcdefghijklmnopqrstuvwxyz";
const FOCUS_GRACE_MS = 10_000;

function randomLetters(length) {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return out;
}

export function createMeetingCode() {
  return `${randomLetters(3)}-${randomLetters(4)}-${randomLetters(3)}`;
}

export function isMeetingCode(value) {
  return typeof value === "string" && /^[a-z]{3}-[a-z]{4}-[a-z]{3}$/.test(value);
}

function participantView(participant) {
  return {
    id: participant.id,
    role: participant.role,
    name: participant.name,
    joinedAt: participant.joinedAt,
  };
}

export function createMeetingRegistry(config) {
  const meetingsByTeacher = new Map();
  const meetingsByJoinToken = new Map();
  const meetingsByCode = new Map();
  const meetingsById = new Map();

  function now() {
    return config.now();
  }

  function publicMeeting(meeting, viewer) {
    const includeFocus = viewer?.role === "teacher" || viewer?.role === "admin";
    const base = {
      id: meeting.id,
      teacherId: meeting.teacherId,
      teacherAlias: meeting.teacherAlias,
      status: meeting.status,
      meetingCode: meeting.meetingCode,
      meetingCodeDate: meeting.meetingCodeDate,
      studentJoinPath: meeting.joinToken ? `/join/${meeting.joinToken}` : null,
      startedAt: meeting.startedAt,
      endedAt: meeting.endedAt,
      participants: [...meeting.participants.values()].map(participantView),
      livekitRoom: meeting.livekitRoom,
    };
    if (!includeFocus) {
      return base;
    }
    return {
      ...base,
      focusLosses: meeting.focusLosses,
      pendingSirens: meeting.pendingSirens,
      studentFocus: meeting.student
        ? {
            name: meeting.student.name,
            status: meeting.student.focusStatus,
            lostAt: meeting.student.focusLostAt,
            screenSharing: meeting.student.screenSharing,
          }
        : null,
    };
  }

  function getByTeacher(teacherId) {
    return meetingsByTeacher.get(teacherId) ?? null;
  }

  function startClass(teacher, alias) {
    const existing = meetingsByTeacher.get(teacher.id);
    if (existing && existing.status === "live") {
      if (alias) {
        existing.teacherAlias = alias;
      }
      return existing;
    }
    const started = now();
    const meeting = {
      id: `mtg_${randomBytes(8).toString("hex")}`,
      teacherId: teacher.id,
      teacherUsername: teacher.username,
      teacherAlias: alias || teacher.alias || "",
      status: "live",
      meetingCode: null,
      meetingCodeDate: null,
      joinToken: null,
      livekitRoom: null,
      startedAt: stamp(started),
      endedAt: null,
      participants: new Map(),
      student: null,
      focusLosses: [],
      pendingSirens: [],
      focusTimer: null,
    };
    const teacherParticipant = {
      id: `tch_${teacher.id}`,
      role: "teacher",
      name: meeting.teacherAlias,
      joinedAt: stamp(started),
    };
    meeting.participants.set(teacherParticipant.id, teacherParticipant);
    meetingsByTeacher.set(teacher.id, meeting);
    meetingsById.set(meeting.id, meeting);
    return meeting;
  }

  function setAlias(teacherId, alias) {
    const meeting = meetingsByTeacher.get(teacherId);
    if (meeting && meeting.status === "live") {
      meeting.teacherAlias = alias;
      const teacherParticipant = meeting.participants.get(`tch_${teacherId}`);
      if (teacherParticipant) {
        teacherParticipant.name = alias;
      }
    }
    return meeting;
  }

  function generateDailyCode(teacherId) {
    const meeting = meetingsByTeacher.get(teacherId);
    if (!meeting || meeting.status !== "live") {
      return { error: "class_not_started" };
    }
    const today = calendarDateIst(now());
    if (meeting.meetingCode && meeting.meetingCodeDate === today) {
      return { meeting };
    }
    if (meeting.meetingCode) {
      meetingsByCode.delete(meeting.meetingCode);
    }
    if (meeting.joinToken) {
      meetingsByJoinToken.delete(meeting.joinToken);
    }
    let code = createMeetingCode();
    while (meetingsByCode.has(code)) {
      code = createMeetingCode();
    }
    meeting.meetingCode = code;
    meeting.meetingCodeDate = today;
    meeting.joinToken = randomBytes(18).toString("base64url");
    meeting.livekitRoom = `sahanetra-${meeting.teacherId}-${code}`;
    meetingsByCode.set(code, meeting);
    meetingsByJoinToken.set(meeting.joinToken, meeting);
    return { meeting };
  }

  function findJoin(joinToken) {
    return meetingsByJoinToken.get(joinToken) ?? null;
  }

  function findByCode(code) {
    return meetingsByCode.get(code) ?? null;
  }

  function clearFocusTimer(meeting) {
    if (meeting.focusTimer) {
      config.clearTimeout(meeting.focusTimer);
      meeting.focusTimer = null;
    }
  }

  function joinStudent(meeting, name) {
    if (!meeting || meeting.status !== "live") {
      return { error: "class_not_available" };
    }
    if (!meeting.meetingCode || !meeting.joinToken) {
      return { error: "meeting_code_not_ready" };
    }
    if (meeting.student && meeting.student.name && meeting.status === "live") {
      // Same student may rejoin after closing the browser. Replace the live student slot.
      meeting.participants.delete(meeting.student.id);
    }
    const joined = now();
    const student = {
      id: `stu_${randomBytes(6).toString("hex")}`,
      role: "student",
      name,
      joinedAt: stamp(joined),
      focusStatus: "focused",
      focusLostAt: null,
      screenSharing: false,
      consentAcknowledged: true,
    };
    meeting.student = student;
    meeting.participants.set(student.id, student);
    return { meeting, student };
  }

  function markScreenShare(meeting, sharing) {
    if (!meeting?.student) {
      return;
    }
    meeting.student.screenSharing = Boolean(sharing);
    if (meeting.student.screenSharing && meeting.student.focusStatus !== "away") {
      clearFocusTimer(meeting);
      meeting.student.focusStatus = "focused";
      meeting.student.focusLostAt = null;
    }
  }

  function reportFocusLost(meeting) {
    if (!meeting?.student || meeting.status !== "live") {
      return { error: "no_student_session" };
    }
    if (meeting.student.screenSharing) {
      return { meeting, ignored: "screen_sharing" };
    }
    if (meeting.student.focusStatus === "away" || meeting.focusTimer) {
      return { meeting };
    }
    const lostAt = now();
    meeting.student.focusLostAt = stamp(lostAt);
    meeting.student.focusStatus = "focused";
    meeting.focusTimer = config.setTimeout(() => {
      meeting.focusTimer = null;
      if (!meeting.student || meeting.status !== "live" || meeting.student.screenSharing) {
        return;
      }
      if (!meeting.student.focusLostAt) {
        return;
      }
      const sirenAt = now();
      meeting.student.focusStatus = "away";
      const record = {
        studentName: meeting.student.name,
        focusLostAt: meeting.student.focusLostAt,
        sirenAt: stamp(sirenAt),
      };
      meeting.focusLosses.push(record);
      meeting.pendingSirens.push({
        id: `siren_${randomBytes(4).toString("hex")}`,
        studentName: meeting.student.name,
        sirenAt: record.sirenAt,
      });
    }, FOCUS_GRACE_MS);
    return { meeting };
  }

  function reportFocusReturned(meeting) {
    if (!meeting?.student || meeting.status !== "live") {
      return { error: "no_student_session" };
    }
    if (meeting.student.focusStatus !== "away") {
      clearFocusTimer(meeting);
      meeting.student.focusLostAt = null;
      meeting.student.focusStatus = "focused";
    } else {
      meeting.student.focusStatus = "focused";
      meeting.student.focusLostAt = null;
    }
    return { meeting };
  }

  function ackSirens(meeting, ids) {
    if (!meeting) {
      return;
    }
    if (!ids || ids.length === 0) {
      meeting.pendingSirens = [];
      return;
    }
    const keep = new Set(ids);
    meeting.pendingSirens = meeting.pendingSirens.filter((item) => !keep.has(item.id));
  }

  function endClass(teacherId) {
    const meeting = meetingsByTeacher.get(teacherId);
    if (!meeting || meeting.status !== "live") {
      return { error: "class_not_started" };
    }
    clearFocusTimer(meeting);
    meeting.status = "ended";
    meeting.endedAt = stamp(now());
    if (meeting.meetingCode) {
      meetingsByCode.delete(meeting.meetingCode);
    }
    if (meeting.joinToken) {
      meetingsByJoinToken.delete(meeting.joinToken);
    }
    return { meeting };
  }

  function listMeetings() {
    return [...meetingsById.values()];
  }

  function summaryFromMeeting(meeting) {
    return {
      id: meeting.id,
      teacherId: meeting.teacherId,
      teacherUsername: meeting.teacherUsername,
      teacherAlias: meeting.teacherAlias,
      studentName: meeting.student?.name ?? null,
      meetingCode: meeting.meetingCode,
      startedAt: meeting.startedAt,
      endedAt: meeting.endedAt,
      focusLosses: meeting.focusLosses,
      readOnly: true,
    };
  }

  return {
    publicMeeting,
    getByTeacher,
    startClass,
    setAlias,
    generateDailyCode,
    findJoin,
    findByCode,
    joinStudent,
    markScreenShare,
    reportFocusLost,
    reportFocusReturned,
    ackSirens,
    endClass,
    listMeetings,
    summaryFromMeeting,
    getById: (id) => meetingsById.get(id) ?? null,
  };
}

import { BarChart, Card, Title } from "@tremor/react";
import type { Summary } from "@/lib/api";
import { formatLocalTime } from "@/lib/time";

export function SummaryCharts({ summaries }: { summaries: Summary[] }) {
  const byStudent = new Map<string, number>();
  const rows: { name: string; student: string; time: string; siren: string }[] = [];

  for (const summary of summaries) {
    for (const event of summary.focusLosses) {
      byStudent.set(event.studentName, (byStudent.get(event.studentName) ?? 0) + 1);
      rows.push({
        name: event.studentName,
        student: event.studentName,
        time: formatLocalTime(event.focusLostAt),
        siren: formatLocalTime(event.sirenAt),
      });
    }
  }

  const chartData = [...byStudent.entries()].map(([student, losses]) => ({
    student,
    losses,
  }));

  return (
    <div className="grid gap-4">
      <Card className="bg-card">
        <Title>Focus losses by student</Title>
        {chartData.length ? (
          <BarChart
            className="mt-4 h-64"
            data={chartData}
            index="student"
            categories={["losses"]}
            colors={["emerald"]}
            yAxisWidth={48}
          />
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            No focus losses have been saved yet.
          </p>
        )}
      </Card>
      <div className="overflow-x-auto rounded-xl border border-gold/30">
        <table className="w-full text-left text-sm">
          <thead className="bg-forest text-cream">
            <tr>
              <th className="px-3 py-2 font-semibold">Student</th>
              <th className="px-3 py-2 font-semibold">Focus loss</th>
              <th className="px-3 py-2 font-semibold">Siren</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((row, index) => (
                <tr key={`${row.student}-${index}`} className="border-t border-gold/20">
                  <td className="px-3 py-2">{row.student}</td>
                  <td className="px-3 py-2">{row.time}</td>
                  <td className="px-3 py-2">{row.siren}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-3 py-3 text-muted-foreground" colSpan={3}>
                  No timestamped focus losses in these summaries.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

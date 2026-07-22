import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  Chip,
  Paper,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Typography,
  Link as MLink,
} from "@mui/material";
import { AppShell } from "@/components/AppShell";
import {
  skillsQueryOptions,
  testResultsQueryOptions,
  jobLogsQueryOptions,
} from "@/lib/skillforge-queries";

export const Route = createFileRoute("/_authenticated/history")({
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(skillsQueryOptions);
    context.queryClient.ensureQueryData(testResultsQueryOptions);
    context.queryClient.ensureQueryData(jobLogsQueryOptions);
  },
  component: History,
});

function History() {
  const [tab, setTab] = useState<"skills" | "tests" | "jobs">("tests");
  const { data: skills } = useSuspenseQuery(skillsQueryOptions);
  const { data: tests } = useSuspenseQuery(testResultsQueryOptions);
  const { data: jobs } = useSuspenseQuery(jobLogsQueryOptions);

  return (
    <AppShell>
      <Typography variant="h4" gutterBottom>
        History & audit log
      </Typography>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab value="skills" label={`Learned skills (${skills.length})`} />
        <Tab value="tests" label={`Test history (${tests.length})`} />
        <Tab value="jobs" label={`Viewed jobs (${jobs.length})`} />
      </Tabs>

      <Paper elevation={0} variant="outlined">
        <TableContainer>
          {tab === "skills" && (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Skill</TableCell>
                  <TableCell>Years</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Added</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {skills.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>{s.skill_name}</TableCell>
                    <TableCell>{Number(s.years_experience)}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={s.status}
                        color={s.status === "PREFERRED" ? "primary" : "secondary"}
                      />
                    </TableCell>
                    <TableCell>
                      {new Date(s.created_at).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {tab === "tests" && (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Test ID</TableCell>
                  <TableCell>Skill</TableCell>
                  <TableCell>Difficulty</TableCell>
                  <TableCell>Score</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tests.map((t) => {
                  const pass = Number(t.score_percentage) >= 60;
                  return (
                    <TableRow key={t.id}>
                      <TableCell>{t.id.slice(0, 8)}</TableCell>
                      <TableCell>{t.skill_name}</TableCell>
                      <TableCell>{t.difficulty}</TableCell>
                      <TableCell>
                        {Number(t.score_percentage).toFixed(0)}% ({t.correct_answers}/
                        {t.total_questions})
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={pass ? "PASS" : "FAIL"}
                          color={pass ? "success" : "warning"}
                        />
                      </TableCell>
                      <TableCell>
                        {new Date(t.created_at).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
          {tab === "jobs" && (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Job title</TableCell>
                  <TableCell>Company</TableCell>
                  <TableCell>Platform</TableCell>
                  <TableCell>Viewed</TableCell>
                  <TableCell>Application link</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {jobs.map((j) => (
                  <TableRow key={j.id}>
                    <TableCell>{j.job_title}</TableCell>
                    <TableCell>{j.company}</TableCell>
                    <TableCell>
                      <Chip size="small" label={j.platform} />
                    </TableCell>
                    <TableCell>{new Date(j.viewed_at).toLocaleString()}</TableCell>
                    <TableCell>
                      {j.application_link ? (
                        <MLink href={j.application_link} target="_blank" rel="noopener noreferrer">
                          Open
                        </MLink>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TableContainer>
      </Paper>
    </AppShell>
  );
}

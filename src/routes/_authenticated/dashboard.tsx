import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  Box,
  Button,
  Grid,
  LinearProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import QuizIcon from "@mui/icons-material/Quiz";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import TimerIcon from "@mui/icons-material/Timer";
import { AppShell } from "@/components/AppShell";
import {
  skillsQueryOptions,
  testResultsQueryOptions,
  jobLogsQueryOptions,
} from "@/lib/skillforge-queries";

export const Route = createFileRoute("/_authenticated/dashboard")({
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(skillsQueryOptions);
    context.queryClient.ensureQueryData(testResultsQueryOptions);
    context.queryClient.ensureQueryData(jobLogsQueryOptions);
  },
  component: Dashboard,
});

function StatCard({
  label,
  value,
  icon,
  hint,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  hint?: string;
}) {
  return (
    <Paper sx={{ p: 3, height: "100%" }} elevation={0} variant="outlined">
      <Stack direction="row" sx={{justifyContent: "space-between", alignItems: "flex-start"}}>
        <Box>
          <Typography variant="overline" color="text.secondary">
            {label}
          </Typography>
          <Typography variant="h4" sx={{fontWeight: 800}}>
            {value}
          </Typography>
          {hint && (
            <Typography variant="caption" color="text.secondary">
              {hint}
            </Typography>
          )}
        </Box>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 2,
            bgcolor: "primary.main",
            color: "primary.contrastText",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {icon}
        </Box>
      </Stack>
    </Paper>
  );
}

function Dashboard() {
  const { data: skills } = useSuspenseQuery(skillsQueryOptions);
  const { data: tests } = useSuspenseQuery(testResultsQueryOptions);
  const { data: jobs } = useSuspenseQuery(jobLogsQueryOptions);

  const preferred = skills.filter((s) => s.status === "PREFERRED");

  const avgPass =
    tests.length === 0
      ? 0
      : Math.round(
          tests.reduce((a, t) => a + Number(t.score_percentage), 0) / tests.length,
        );
  const mastered = new Set(
    tests.filter((t) => Number(t.score_percentage) >= 80).map((t) => t.skill_name),
  ).size;
  const totalHours = tests.length * 0.25; // ~15 min per test

  // per-skill best score
  const perSkill = preferred.map((s) => {
    const relevant = tests.filter((t) => t.skill_name === s.skill_name);
    const best = relevant.length
      ? Math.max(...relevant.map((t) => Number(t.score_percentage)))
      : 0;
    return { skill: s.skill_name, score: best, count: relevant.length };
  });

  const activity: { label: string; when: string }[] = [];
  tests.slice(0, 2).forEach((t) =>
    activity.push({
      label: `Took ${t.difficulty.toLowerCase()} test on ${t.skill_name} — ${Number(
        t.score_percentage,
      ).toFixed(0)}%`,
      when: new Date(t.created_at).toLocaleString(),
    }),
  );
  jobs.slice(0, 2).forEach((j) =>
    activity.push({
      label: `Viewed “${j.job_title}” at ${j.company} (${j.platform})`,
      when: new Date(j.viewed_at).toLocaleString(),
    }),
  );
  activity.sort((a, b) => (a.when < b.when ? 1 : -1));

  if (preferred.length === 0) {
    return (
      <AppShell>
        <Paper sx={{ p: 4, textAlign: "center" }} elevation={0} variant="outlined">
          <Typography variant="h5" gutterBottom>
            Let's build your skill matrix
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Pick your preferred skills and years of experience to unlock the
            dashboard, tests and matched jobs.
          </Typography>
          <Button component={Link} to="/onboarding" variant="contained">
            Start onboarding
          </Button>
        </Paper>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Typography variant="h4" gutterBottom>
        Welcome back
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        A snapshot of your practice and progress.
      </Typography>

      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatCard label="Tests taken" value={String(tests.length)} icon={<QuizIcon />} />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatCard label="Avg pass" value={`${avgPass}%`} icon={<CheckCircleIcon />} />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatCard label="Mastered skills" value={String(mastered)} icon={<EmojiEventsIcon />} hint=">= 80% score" />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatCard label="Hours practiced" value={totalHours.toFixed(1)} icon={<TimerIcon />} />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Paper sx={{ p: 3 }} elevation={0} variant="outlined">
            <Typography variant="h6" gutterBottom>
              Progress per skill
            </Typography>
            <Stack spacing={2.5} sx={{ mt: 2 }}>
              {perSkill.map((row) => (
                <Box key={row.skill}>
                  <Stack
                    direction="row"
                   
                    sx={{ mb: 0.5, justifyContent: "space-between"}}
                  >
                    <Typography variant="body2" sx={{fontWeight: 600}}>
                      {row.skill}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {row.count === 0
                        ? "No tests yet"
                        : `Best ${row.score.toFixed(0)}%`}
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={row.score}
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                </Box>
              ))}
            </Stack>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 5 }}>
          <Paper sx={{ p: 3 }} elevation={0} variant="outlined">
            <Typography variant="h6" gutterBottom>
              Recent activity
            </Typography>
            {activity.length === 0 ? (
              <Typography color="text.secondary" variant="body2">
                Take your first mock test to see activity here.
              </Typography>
            ) : (
              <Stack spacing={2} sx={{ mt: 1 }}>
                {activity.slice(0, 3).map((a, i) => (
                  <Box key={i} sx={{ pl: 2, borderLeft: 3, borderColor: "primary.main" }}>
                    <Typography variant="body2">{a.label}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {a.when}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            )}
          </Paper>
        </Grid>
      </Grid>
    </AppShell>
  );
}

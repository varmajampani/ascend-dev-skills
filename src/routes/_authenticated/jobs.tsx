import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import {
  Box,
  Button,
  Chip,
  Grid,
  Paper,
  Stack,
  Typography,
  LinearProgress,
} from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { AppShell } from "@/components/AppShell";
import { skillsQueryOptions } from "@/lib/skillforge-queries";
import { JOBS, computeMatchScore, type Job } from "@/lib/skills-catalog";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/jobs")({
  loader: ({ context }) => context.queryClient.ensureQueryData(skillsQueryOptions),
  component: Jobs,
});

function JobCard({
  job,
  score,
  onView,
}: {
  job: Job;
  score: number;
  onView: () => void;
}) {
  return (
    <Paper sx={{ p: 3, height: "100%" }} elevation={0} variant="outlined">
      <Stack
        direction="row"
       
       
        sx={{ mb: 1, justifyContent: "space-between", alignItems: "flex-start"}}
      >
        <Box>
          <Typography variant="h6">{job.title}</Typography>
          <Typography color="text.secondary" variant="body2">
            {job.company} · {job.requiredYears}+ yrs
          </Typography>
        </Box>
        <Chip label={job.platform} size="small" />
      </Stack>
      <Stack direction="row" spacing={0.5} useFlexGap sx={{ my: 1.5, flexWrap: "wrap"}}>
        {job.requiredSkills.map((s) => (
          <Chip key={s} label={s} size="small" variant="outlined" />
        ))}
      </Stack>
      <Box sx={{ mb: 2 }}>
        <Stack direction="row" sx={{ mb: 0.5, justifyContent: "space-between"}}>
          <Typography variant="caption" color="text.secondary">
            Match score
          </Typography>
          <Typography variant="caption" sx={{fontWeight: 700}}>
            {score}%
          </Typography>
        </Stack>
        <LinearProgress variant="determinate" value={score} sx={{ height: 6, borderRadius: 3 }} />
      </Box>
      <Button
        fullWidth
        variant="contained"
        endIcon={<OpenInNewIcon />}
        onClick={onView}
        component="a"
        href={job.link}
        target="_blank"
        rel="noopener noreferrer"
      >
        View & apply
      </Button>
    </Paper>
  );
}

function Jobs() {
  const { data: skills } = useSuspenseQuery(skillsQueryOptions);
  const qc = useQueryClient();
  const scored = JOBS.map((j) => ({
    job: j,
    score: computeMatchScore(
      j,
      skills.map((s) => ({
        skill_name: s.skill_name,
        years_experience: Number(s.years_experience),
      })),
    ),
  }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  async function logView(j: Job) {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (!user) return;
    await supabase.from("job_view_logs").insert({
      user_id: user.id,
      job_title: j.title,
      company: j.company,
      platform: j.platform,
      application_link: j.link,
    });
    qc.invalidateQueries({ queryKey: ["job_view_logs"] });
  }

  return (
    <AppShell>
      <Typography variant="h4" gutterBottom>
        Smart job board
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Ranked by how well each role matches your skill × years matrix.
      </Typography>

      {scored.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: "center" }} elevation={0} variant="outlined">
          <Typography color="text.secondary">
            Add some preferred skills in Profile to see matched roles.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={2}>
          {scored.map(({ job, score }) => (
            <Grid key={job.id} size={{ xs: 12, md: 6, lg: 4 }}>
              <JobCard job={job} score={score} onView={() => logView(job)} />
            </Grid>
          ))}
        </Grid>
      )}
    </AppShell>
  );
}

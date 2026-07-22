import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Box,
  Button,
  Container,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import BoltIcon from "@mui/icons-material/Bolt";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import QuizIcon from "@mui/icons-material/Quiz";
import WorkIcon from "@mui/icons-material/Work";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SkillForge — Sharpen your engineering edge" },
      {
        name: "description",
        content:
          "Log your skills, take adaptive mock assessments, follow guided learning paths, and discover jobs matched to your exact profile matrix.",
      },
      { property: "og:title", content: "SkillForge — Sharpen your engineering edge" },
      {
        property: "og:description",
        content:
          "Log your skills, take adaptive mock assessments, follow guided learning paths, and discover jobs matched to your exact profile matrix.",
      },
    ],
  }),
  component: Landing,
});

function Feature({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <Paper sx={{ p: 3, height: "100%" }} elevation={0} variant="outlined">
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
          mb: 1.5,
        }}
      >
        {icon}
      </Box>
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {desc}
      </Typography>
    </Paper>
  );
}

function Landing() {
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 12 } }}>
        <Stack
          direction="row"
         
         
          sx={{ mb: 8, justifyContent: "space-between", alignItems: "center"}}
        >
          <Stack direction="row" spacing={1.5} sx={{alignItems: "center"}}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 2,
                bgcolor: "primary.main",
                color: "primary.contrastText",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <BoltIcon />
            </Box>
            <Typography variant="h5" sx={{fontWeight: 800}}>
              SkillForge
            </Typography>
          </Stack>
          <Button component={Link} to="/auth" variant="outlined">
            Sign in
          </Button>
        </Stack>

        <Grid container spacing={6} sx={{alignItems: "center"}}>
          <Grid size={{ xs: 12, md: 7 }}>
            <Typography variant="h2" sx={{ fontSize: { xs: 40, md: 56 }, mb: 3 }}>
              Log your skills. Prove them. Get matched.
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 4, fontWeight: 400 }}>
              SkillForge is a technical prep platform that turns your self-reported skill
              matrix into adaptive mock tests, tailored learning paths, and real job
              matches.
            </Typography>
            <Stack direction="row" spacing={2}>
              <Button
                component={Link}
                to="/auth"
                size="large"
                variant="contained"
              >
                Get started free
              </Button>
              <Button
                component={Link}
                to="/auth"
                size="large"
                variant="text"
              >
                I already have an account
              </Button>
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                background:
                  "linear-gradient(135deg, rgba(79,70,229,0.08), rgba(14,165,233,0.08))",
                border: 1,
                borderColor: "divider",
              }}
            >
              <Typography variant="overline" color="text.secondary">
                Your snapshot
              </Typography>
              <Typography variant="h4" sx={{ mb: 2, fontWeight: 800}}>
                4 skills · 12 tests · 87% avg
              </Typography>
              <Stack spacing={1.5}>
                {["React 92%", "TypeScript 88%", "Java 74%", "Spring Boot 61%"].map(
                  (s) => (
                    <Box
                      key={s}
                      sx={{
                        px: 2,
                        py: 1,
                        borderRadius: 2,
                        bgcolor: "background.paper",
                        border: 1,
                        borderColor: "divider",
                      }}
                    >
                      {s}
                    </Box>
                  ),
                )}
              </Stack>
            </Paper>
          </Grid>
        </Grid>

        <Grid container spacing={3} sx={{ mt: 8 }}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Feature
              icon={<QuizIcon />}
              title="Adaptive mock tests"
              desc="MCQs, fill-in-the-blanks, and code-gap questions. Sequential wizard — no skipping ahead."
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Feature
              icon={<TrendingUpIcon />}
              title="Performance analytics"
              desc="Per-skill progress, mastery tracking, and a live activity timeline."
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Feature
              icon={<WorkIcon />}
              title="Matched job board"
              desc="Every listing scored against your exact skill × years matrix."
            />
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}

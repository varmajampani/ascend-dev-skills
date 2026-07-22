import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import { AppShell } from "@/components/AppShell";
import { skillsQueryOptions } from "@/lib/skillforge-queries";

export const Route = createFileRoute("/_authenticated/test")({
  loader: ({ context }) => context.queryClient.ensureQueryData(skillsQueryOptions),
  component: TestConfig,
});

function TestConfig() {
  const { data: skills } = useSuspenseQuery(skillsQueryOptions);
  const [skill, setSkill] = useState("");
  const [difficulty, setDifficulty] = useState<"BASIC" | "INTERMEDIATE" | "ADVANCED">(
    "BASIC",
  );
  const navigate = useNavigate();
  const isLearning = useMemo(
    () => skills.find((s) => s.skill_name === skill)?.status === "LEARNING",
    [skills, skill],
  );

  const preferred = skills.filter((s) => s.status === "PREFERRED");
  const learning = skills.filter((s) => s.status === "LEARNING");

  return (
    <AppShell>
      <Typography variant="h4" gutterBottom>
        Configure a mock test
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Choose a target skill from your profile. Learning skills unlock difficulty
        selection.
      </Typography>

      <Paper sx={{ p: 3, maxWidth: 640 }} elevation={0} variant="outlined">
        <Stack spacing={3}>
          <FormControl fullWidth>
            <InputLabel id="skill-l">Target skill</InputLabel>
            <Select
              labelId="skill-l"
              label="Target skill"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
            >
              {preferred.length > 0 && (
                <MenuItem disabled>— Preferred —</MenuItem>
              )}
              {preferred.map((s) => (
                <MenuItem key={s.id} value={s.skill_name}>
                  {s.skill_name} · {Number(s.years_experience)} yrs
                </MenuItem>
              ))}
              {learning.length > 0 && <MenuItem disabled>— Learning —</MenuItem>}
              {learning.map((s) => (
                <MenuItem key={s.id} value={s.skill_name}>
                  {s.skill_name}
                </MenuItem>
              ))}
              {skills.length === 0 && (
                <MenuItem disabled>Add skills in Profile first</MenuItem>
              )}
            </Select>
          </FormControl>

          {isLearning && (
            <FormControl fullWidth>
              <InputLabel id="diff-l">Difficulty</InputLabel>
              <Select
                labelId="diff-l"
                label="Difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
              >
                <MenuItem value="BASIC">Basic</MenuItem>
                <MenuItem value="INTERMEDIATE">Intermediate</MenuItem>
                <MenuItem value="ADVANCED">Advanced</MenuItem>
              </Select>
            </FormControl>
          )}

          <Button
            variant="contained"
            size="large"
            startIcon={<PlayArrowIcon />}
            disabled={!skill}
            onClick={() =>
              navigate({
                to: "/test/active",
                search: { skill, difficulty: isLearning ? difficulty : "BASIC" },
              })
            }
          >
            Start test
          </Button>
        </Stack>
      </Paper>
    </AppShell>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Box,
  Button,
  Chip,
  Grid,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import AddIcon from "@mui/icons-material/Add";
import { AppShell } from "@/components/AppShell";
import { skillsQueryOptions } from "@/lib/skillforge-queries";
import { LEARNING_ROADMAP, REVISE_SYLLABUS, SKILL_CATALOG } from "@/lib/skills-catalog";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/learn")({
  loader: ({ context }) => context.queryClient.ensureQueryData(skillsQueryOptions),
  component: Learn,
});

function roadmap(skill: string) {
  return LEARNING_ROADMAP[skill] ?? LEARNING_ROADMAP.default;
}
function syllabus(skill: string) {
  return REVISE_SYLLABUS[skill] ?? REVISE_SYLLABUS.default;
}

function Learn() {
  const { data: skills } = useSuspenseQuery(skillsQueryOptions);
  const qc = useQueryClient();
  const [tab, setTab] = useState<"learn" | "revise">("learn");
  const owned = new Set(skills.map((s) => s.skill_name));
  const available = SKILL_CATALOG.filter((s) => !owned.has(s));
  const preferred = skills.filter((s) => s.status === "PREFERRED");
  const learning = skills.filter((s) => s.status === "LEARNING");

  async function addLearning(skill: string) {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (!user) return;
    await supabase.from("user_skills").insert({
      user_id: user.id,
      skill_name: skill,
      years_experience: 0,
      status: "LEARNING",
    });
    await qc.invalidateQueries({ queryKey: ["user_skills"] });
  }

  return (
    <AppShell>
      <Typography variant="h4" gutterBottom>
        Preparation & Learning Hub
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Discover new tech to learn, or revise the syllabus for your existing skills.
      </Typography>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab value="learn" label="Learn New Skill" />
        <Tab value="revise" label="Revise & Recall" />
      </Tabs>

      {tab === "learn" ? (
        <>
          {learning.length > 0 && (
            <Paper sx={{ p: 3, mb: 3 }} elevation={0} variant="outlined">
              <Typography variant="h6" gutterBottom>
                Currently learning
              </Typography>
              <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap: "wrap"}}>
                {learning.map((s) => (
                  <Chip key={s.id} label={s.skill_name} color="secondary" />
                ))}
              </Stack>
            </Paper>
          )}
          <Grid container spacing={2}>
            {available.length === 0 && (
              <Grid size={12}>
                <Paper sx={{ p: 3 }} elevation={0} variant="outlined">
                  <Typography color="text.secondary">
                    You've added every skill in our catalog. Nice.
                  </Typography>
                </Paper>
              </Grid>
            )}
            {available.map((s) => (
              <Grid key={s} size={{ xs: 12, md: 6 }}>
                <Paper sx={{ p: 3 }} elevation={0} variant="outlined">
                  <Stack
                    direction="row"
                   
                   
                    sx={{ mb: 1.5, justifyContent: "space-between", alignItems: "center"}}
                  >
                    <Typography variant="h6">{s}</Typography>
                    <Button
                      size="small"
                      startIcon={<AddIcon />}
                      onClick={() => addLearning(s)}
                      variant="outlined"
                    >
                      Add to learning
                    </Button>
                  </Stack>
                  <Typography variant="caption" color="text.secondary">
                    Starting roadmap
                  </Typography>
                  <List dense>
                    {roadmap(s).map((step, i) => (
                      <ListItem key={i} disableGutters>
                        <ListItemIcon sx={{ minWidth: 28 }}>
                          <CheckCircleOutlineIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary={step} />
                      </ListItem>
                    ))}
                  </List>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </>
      ) : (
        <Grid container spacing={2}>
          {preferred.length === 0 && (
            <Grid size={12}>
              <Paper sx={{ p: 3 }} elevation={0} variant="outlined">
                <Typography color="text.secondary">
                  Add preferred skills in Profile to see revise syllabi here.
                </Typography>
              </Paper>
            </Grid>
          )}
          {preferred.map((s) => (
            <Grid key={s.id} size={{ xs: 12, md: 6 }}>
              <Paper sx={{ p: 3 }} elevation={0} variant="outlined">
                <Typography variant="h6" gutterBottom>
                  {s.skill_name}
                  <Typography component="span" color="text.secondary" sx={{ ml: 1 }}>
                    · {Number(s.years_experience)} yrs
                  </Typography>
                </Typography>
                <List dense>
                  {[...roadmap(s.skill_name), ...syllabus(s.skill_name)].map((step, i) => (
                    <ListItem key={i} disableGutters>
                      <ListItemIcon sx={{ minWidth: 28 }}>
                        <CheckCircleOutlineIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={step} />
                    </ListItem>
                  ))}
                </List>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}
    </AppShell>
  );
}

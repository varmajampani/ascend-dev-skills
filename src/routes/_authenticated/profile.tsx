import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Box,
  Button,
  Chip,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/DeleteOutlineOutlined";
import AddIcon from "@mui/icons-material/Add";
import { AppShell } from "@/components/AppShell";
import { skillsQueryOptions, type UserSkill } from "@/lib/skillforge-queries";
import { SKILL_CATALOG } from "@/lib/skills-catalog";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/profile")({
  loader: ({ context }) => context.queryClient.ensureQueryData(skillsQueryOptions),
  component: Profile,
});

function Profile() {
  const { data: skills } = useSuspenseQuery(skillsQueryOptions);
  const qc = useQueryClient();
  const [addSkill, setAddSkill] = useState("");
  const [addYears, setAddYears] = useState(1);
  const [addStatus, setAddStatus] =
    useState<"PREFERRED" | "LEARNING">("PREFERRED");

  const available = SKILL_CATALOG.filter(
    (s) => !skills.some((u) => u.skill_name === s),
  );

  async function updateSkill(row: UserSkill, changes: Partial<UserSkill>) {
    await supabase.from("user_skills").update(changes).eq("id", row.id);
    qc.invalidateQueries({ queryKey: ["user_skills"] });
  }
  async function removeSkill(row: UserSkill) {
    await supabase.from("user_skills").delete().eq("id", row.id);
    qc.invalidateQueries({ queryKey: ["user_skills"] });
  }
  async function insertSkill() {
    if (!addSkill) return;
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (!user) return;
    await supabase.from("user_skills").insert({
      user_id: user.id,
      skill_name: addSkill,
      years_experience: addYears,
      status: addStatus,
    });
    setAddSkill("");
    setAddYears(1);
    setAddStatus("PREFERRED");
    qc.invalidateQueries({ queryKey: ["user_skills"] });
  }

  return (
    <AppShell>
      <Typography variant="h4" gutterBottom>
        Profile & settings
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Manage your skill matrix. Changes flow through to tests and job matches.
      </Typography>

      <Paper sx={{ p: 3, mb: 3 }} elevation={0} variant="outlined">
        <Typography variant="h6" gutterBottom>
          Add a skill
        </Typography>
        <Grid container spacing={2} sx={{alignItems: "center"}}>
          <Grid size={{ xs: 12, md: 5 }}>
            <FormControl fullWidth size="small">
              <InputLabel id="add-s">Skill</InputLabel>
              <Select
                labelId="add-s"
                label="Skill"
                value={addSkill}
                onChange={(e) => setAddSkill(e.target.value)}
              >
                {available.map((s) => (
                  <MenuItem key={s} value={s}>
                    {s}
                  </MenuItem>
                ))}
                {available.length === 0 && (
                  <MenuItem disabled>No skills left to add</MenuItem>
                )}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <TextField
              size="small"
              type="number"
              fullWidth
              label="Years"
              value={addYears}
              onChange={(e) => setAddYears(Math.max(0, Number(e.target.value)))}
              slotProps={{ htmlInput: { min: 0, max: 40, step: 0.5 } }}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <FormControl fullWidth size="small">
              <InputLabel id="add-st">Status</InputLabel>
              <Select
                labelId="add-st"
                label="Status"
                value={addStatus}
                onChange={(e) =>
                  setAddStatus(e.target.value as "PREFERRED" | "LEARNING")
                }
              >
                <MenuItem value="PREFERRED">Preferred</MenuItem>
                <MenuItem value="LEARNING">Learning</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<AddIcon />}
              onClick={insertSkill}
              disabled={!addSkill}
            >
              Add
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ p: 3 }} elevation={0} variant="outlined">
        <Typography variant="h6" gutterBottom>
          Your skills
        </Typography>
        <Stack spacing={2} sx={{ mt: 2 }}>
          {skills.length === 0 && (
            <Typography color="text.secondary">
              No skills yet — add one above.
            </Typography>
          )}
          {skills.map((s) => (
            <Box
              key={s.id}
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr auto",
                  md: "2fr 1fr 1fr auto",
                },
                gap: 2,
                alignItems: "center",
                p: 2,
                border: 1,
                borderColor: "divider",
                borderRadius: 2,
              }}
            >
              <Stack direction="row" spacing={1} sx={{alignItems: "center"}}>
                <Typography sx={{fontWeight: 600}}>{s.skill_name}</Typography>
                <Chip
                  size="small"
                  label={s.status}
                  color={s.status === "PREFERRED" ? "primary" : "secondary"}
                />
              </Stack>
              <TextField
                size="small"
                type="number"
                label="Years"
                value={Number(s.years_experience)}
                onChange={(e) =>
                  updateSkill(s, {
                    years_experience: Math.max(0, Number(e.target.value)),
                  })
                }
                slotProps={{ htmlInput: { min: 0, max: 40, step: 0.5 } }}
              />
              <FormControl size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  label="Status"
                  value={s.status}
                  onChange={(e) =>
                    updateSkill(s, {
                      status: e.target.value as "PREFERRED" | "LEARNING",
                    })
                  }
                >
                  <MenuItem value="PREFERRED">Preferred</MenuItem>
                  <MenuItem value="LEARNING">Learning</MenuItem>
                </Select>
              </FormControl>
              <IconButton onClick={() => removeSkill(s)} color="error">
                <DeleteIcon />
              </IconButton>
            </Box>
          ))}
        </Stack>
      </Paper>
    </AppShell>
  );
}

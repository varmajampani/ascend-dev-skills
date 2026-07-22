import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  Box,
  Button,
  Chip,
  Container,
  Paper,
  Slider,
  Stack,
  TextField,
  Typography,
  Alert,
} from "@mui/material";
import { SKILL_CATALOG } from "@/lib/skills-catalog";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";

export const Route = createFileRoute("/_authenticated/onboarding")({
  component: Onboarding,
});

function Onboarding() {
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const navigate = useNavigate();
  const qc = useQueryClient();

  function toggle(skill: string) {
    setSelected((s) => {
      const copy = { ...s };
      if (skill in copy) delete copy[skill];
      else copy[skill] = 1;
      return copy;
    });
  }
  function setYears(skill: string, years: number) {
    setSelected((s) => ({ ...s, [skill]: years }));
  }

  async function save() {
    setErr(null);
    const entries = Object.entries(selected);
    if (entries.length === 0) {
      setErr("Pick at least one skill to continue.");
      return;
    }
    setSaving(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;
      if (!user) throw new Error("Not signed in");
      const rows = entries.map(([skill_name, years]) => ({
        user_id: user.id,
        skill_name,
        years_experience: years,
        status: "PREFERRED" as const,
      }));
      const { error } = await supabase
        .from("user_skills")
        .upsert(rows, { onConflict: "user_id,skill_name" });
      if (error) throw error;
      await qc.invalidateQueries({ queryKey: ["user_skills"] });
      navigate({ to: "/dashboard", replace: true });
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: { xs: 4, md: 8 } }}>
      <Container maxWidth="md">
        <Typography variant="h3" gutterBottom>
          Set up your skill matrix
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 4 }}>
          Choose your preferred skills and set your years of experience for each.
          You can edit these anytime from Profile.
        </Typography>

        <Paper sx={{ p: 3, mb: 3 }} elevation={0} variant="outlined">
          <Typography variant="h6" gutterBottom>
            Pick your skills
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 2 }}>
            {SKILL_CATALOG.map((s) => (
              <Chip
                key={s}
                label={s}
                clickable
                color={s in selected ? "primary" : "default"}
                variant={s in selected ? "filled" : "outlined"}
                onClick={() => toggle(s)}
              />
            ))}
          </Box>
        </Paper>

        {Object.keys(selected).length > 0 && (
          <Paper sx={{ p: 3, mb: 3 }} elevation={0} variant="outlined">
            <Typography variant="h6" gutterBottom>
              Years of experience
            </Typography>
            <Stack spacing={3} sx={{ mt: 2 }}>
              {Object.entries(selected).map(([skill, years]) => (
                <Box key={skill}>
                  <Stack
                    direction="row"
                   
                   
                    sx={{ mb: 1, justifyContent: "space-between", alignItems: "center"}}
                  >
                    <Typography sx={{fontWeight: 600}}>{skill}</Typography>
                    <TextField
                      size="small"
                      type="number"
                      value={years}
                      onChange={(e) =>
                        setYears(skill, Math.max(0, Number(e.target.value)))
                      }
                      slotProps={{ htmlInput: { min: 0, max: 40, step: 0.5 } }}
                      sx={{ width: 100 }}
                    />
                  </Stack>
                  <Slider
                    value={years}
                    onChange={(_, v) => setYears(skill, v as number)}
                    min={0}
                    max={20}
                    step={0.5}
                    marks={[
                      { value: 0, label: "0" },
                      { value: 5, label: "5" },
                      { value: 10, label: "10" },
                      { value: 20, label: "20+" },
                    ]}
                  />
                </Box>
              ))}
            </Stack>
          </Paper>
        )}

        {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}
        <Stack direction="row" spacing={2} sx={{justifyContent: "flex-end"}}>
          <Button onClick={() => navigate({ to: "/dashboard" })}>Skip for now</Button>
          <Button variant="contained" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save & continue"}
          </Button>
        </Stack>
      </Container>
    </Box>
  );
}

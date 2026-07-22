import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { z } from "zod";
import {
  Alert,
  Box,
  Button,
  FormControl,
  LinearProgress,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  FormControlLabel,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { AppShell } from "@/components/AppShell";
import { getQuestions, type Difficulty, type Question } from "@/lib/skills-catalog";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";

const searchSchema = z.object({
  skill: z.string(),
  difficulty: z.enum(["BASIC", "INTERMEDIATE", "ADVANCED"]).default("BASIC"),
});

export const Route = createFileRoute("/_authenticated/test/active")({
  validateSearch: (search) => searchSchema.parse(search),
  component: ActiveTest,
});

function QuestionView({
  q,
  value,
  onChange,
}: {
  q: Question;
  value: number | null;
  onChange: (v: number) => void;
}) {
  if (q.type === "mcq") {
    return (
      <>
        <Typography variant="h6" sx={{ mb: 2 }}>
          {q.q}
        </Typography>
        <RadioGroup
          value={value ?? ""}
          onChange={(e) => onChange(Number(e.target.value))}
        >
          {q.options.map((o, i) => (
            <FormControlLabel key={i} value={i} control={<Radio />} label={o} />
          ))}
        </RadioGroup>
      </>
    );
  }
  if (q.type === "blank") {
    return (
      <>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Complete the sentence:
        </Typography>
        <Box
          sx={{
            fontSize: 18,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 1,
          }}
        >
          <span>{q.prefix}</span>
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <Select
              value={value ?? ""}
              displayEmpty
              onChange={(e) => onChange(Number(e.target.value))}
            >
              <MenuItem value="" disabled>
                choose…
              </MenuItem>
              {q.options.map((o, i) => (
                <MenuItem key={i} value={i}>
                  {o}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <span>{q.suffix}</span>
        </Box>
      </>
    );
  }
  // code gap
  const [before, after] = q.code.split("___");
  return (
    <>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Fill the code gap:
      </Typography>
      <Paper
        sx={{
          p: 2,
          bgcolor: "grey.900",
          color: "grey.50",
          fontFamily: "monospace",
          fontSize: 16,
          overflowX: "auto",
        }}
      >
        <Box component="span" sx={{ whiteSpace: "pre" }}>
          {before}
        </Box>
        <FormControl size="small" sx={{ mx: 1, minWidth: 140, bgcolor: "grey.100", borderRadius: 1 }}>
          <Select
            value={value ?? ""}
            displayEmpty
            onChange={(e) => onChange(Number(e.target.value))}
          >
            <MenuItem value="" disabled>
              choose…
            </MenuItem>
            {q.options.map((o, i) => (
              <MenuItem key={i} value={i}>
                {o}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Box component="span" sx={{ whiteSpace: "pre" }}>
          {after}
        </Box>
      </Paper>
    </>
  );
}

function ActiveTest() {
  const { skill, difficulty } = Route.useSearch();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const questions = useMemo(
    () => getQuestions(skill, difficulty as Difficulty),
    [skill, difficulty],
  );
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    Array(questions.length).fill(null),
  );
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<{
    correct: number;
    total: number;
    score: number;
  } | null>(null);

  const q = questions[idx];
  const current = answers[idx];
  const progress = ((idx + (current !== null ? 1 : 0)) / questions.length) * 100;

  function setAnswer(v: number) {
    setAnswers((a) => a.map((x, i) => (i === idx ? v : x)));
  }

  async function finish() {
    setSubmitting(true);
    try {
      let correct = 0;
      questions.forEach((qq, i) => {
        if (answers[i] === qq.answer) correct += 1;
      });
      const score = Math.round((correct / questions.length) * 100);
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;
      if (user) {
        await supabase.from("test_results").insert({
          user_id: user.id,
          skill_name: skill,
          difficulty,
          total_questions: questions.length,
          correct_answers: correct,
          score_percentage: score,
        });
        await qc.invalidateQueries({ queryKey: ["test_results"] });
      }
      setDone({ correct, total: questions.length, score });
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    const passed = done.score >= 60;
    return (
      <AppShell>
        <Paper sx={{ p: 4, maxWidth: 640 }} elevation={0} variant="outlined">
          <Stack spacing={2} sx={{alignItems: "flex-start"}}>
            <CheckCircleIcon
              sx={{ fontSize: 56, color: passed ? "success.main" : "warning.main" }}
            />
            <Typography variant="h4">
              {done.score}% · {done.correct}/{done.total} correct
            </Typography>
            <Typography color="text.secondary">
              {skill} · {difficulty}
            </Typography>
            <Alert severity={passed ? "success" : "warning"} sx={{ width: "100%" }}>
              {passed
                ? "Nice work — pass mark reached. Try a harder difficulty next."
                : "Below pass mark. Revisit the syllabus in Preparation Hub."}
            </Alert>
            <Stack direction="row" spacing={2}>
              <Button variant="contained" onClick={() => navigate({ to: "/test" })}>
                New test
              </Button>
              <Button onClick={() => navigate({ to: "/history" })}>See history</Button>
            </Stack>
          </Stack>
        </Paper>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Stack
        direction="row"
       
       
        sx={{ mb: 2, justifyContent: "space-between", alignItems: "center"}}
      >
        <Typography variant="h5">
          {skill} · {difficulty}
        </Typography>
        <Typography color="text.secondary">
          Question {idx + 1} of {questions.length}
        </Typography>
      </Stack>
      <LinearProgress
        variant="determinate"
        value={progress}
        sx={{ height: 6, borderRadius: 3, mb: 3 }}
      />
      <Paper sx={{ p: 4, maxWidth: 800 }} elevation={0} variant="outlined">
        <QuestionView q={q} value={current} onChange={setAnswer} />
        <Stack direction="row" sx={{ mt: 4, justifyContent: "flex-end"}}>
          {idx < questions.length - 1 ? (
            <Button
              variant="contained"
              disabled={current === null}
              onClick={() => setIdx((i) => i + 1)}
            >
              Next
            </Button>
          ) : (
            <Button
              variant="contained"
              color="success"
              disabled={current === null || submitting}
              onClick={finish}
            >
              {submitting ? "Scoring…" : "Submit test"}
            </Button>
          )}
        </Stack>
      </Paper>
    </AppShell>
  );
}

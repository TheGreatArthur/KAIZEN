import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getModule } from "@/content";
import { ExamSession } from "@/features/exams/ExamSession";
import { PracticeSession } from "@/features/exercises/PracticeSession";
import { __resetStoreForTests, getProgressSnapshot } from "@/stores/progressStore";

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

beforeEach(() => {
  localStorage.clear();
  __resetStoreForTests();
});

const lesson = getModule("lecon-01")!;

describe("PracticeSession", () => {
  it("shows the correction right after a wrong answer and records it", async () => {
    const user = userEvent.setup();
    const choice = lesson.exercises.filter((e) => e.type === "choice" && e.usage !== "exam");
    render(<PracticeSession lessonId="lecon-01" lessonTitle="Présentation" exercises={choice} examHref="/cours/lecon-01/examen" />);
    const e = choice[0];
    if (e.type !== "choice") throw new Error();
    const wrong = e.choices.find((c) => !e.correction.acceptedAnswers.includes(c))!;
    await user.click(screen.getByLabelText(wrong));
    await user.click(screen.getByRole("button", { name: "Valider" }));
    const status = screen.getByRole("status");
    expect(within(status).getByText("Incorrect")).toBeTruthy();
    expect(status.textContent).toContain(e.correction.acceptedAnswers[0]);
    expect(getProgressSnapshot().exercises[e.id]).toMatchObject({ attempts: 1, lastStatus: "incorrect" });
  });
});

describe("ExamSession", () => {
  it("can be started without practice and shows no correction before the end", async () => {
    const user = userEvent.setup();
    const exam = lesson.exam!;
    render(<ExamSession exam={exam} lessonId="lecon-01" lessonTitle="Présentation" pool={lesson.exercises.filter((e) => exam.questionIds.includes(e.id))} />);
    await user.click(screen.getByRole("button", { name: "Commencer l'examen" }));
    for (let i = 0; i < exam.questionCount - 1; i++) {
      expect(screen.queryByRole("status")).toBeNull();
      expect(screen.queryByText(/Réponse attendue/)).toBeNull();
      await user.click(screen.getByRole("button", { name: "Question suivante" }));
    }
    expect(screen.queryByRole("status")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Terminer et voir la correction" }));
    expect(screen.getByRole("heading", { name: /Résultat : 0 %/ })).toBeTruthy();
    expect(screen.getAllByRole("status")).toHaveLength(exam.questionCount);
    expect(screen.getByRole("button", { name: "Recommencer" })).toBeTruthy();
    expect(screen.getByText("Notions à revoir")).toBeTruthy();
    expect(getProgressSnapshot().exams[exam.id]).toHaveLength(1);
  });
});

import { useState } from "react"
import { ArrowRight, Check, RotateCcw, Trophy, X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { questions } from "../content/questions"

export function Quiz() {
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const question = questions[index]
  const answered = choice !== null
  const correct = choice === question?.answer

  if (!question) {
    return (
      <div className="m-auto grid justify-items-center gap-5 py-8" role="status">
        <Trophy className="size-20 text-primary dark:text-chart-1 motion-safe:animate-in motion-safe:zoom-in-75" />
        <h4 className="font-heading text-3xl font-semibold">Você acertou {score} de {questions.length}</h4>
        <p className="max-w-md text-base text-foreground/80">
          {score === questions.length
            ? "Agora experimente a mesma disputa com as três estratégias no simulador."
            : "Volte aos exemplos que geraram dúvidas e tente novamente no seu ritmo."}
        </p>
        <Button variant="secondary" size="lg" onClick={() => { setIndex(0); setScore(0) }}>
          <RotateCcw /> Refazer quiz
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto my-auto grid w-full max-w-2xl gap-4 py-6 text-left">
      <div key={index} className="grid gap-3 motion-safe:animate-in motion-safe:fade-in">
        <span className="text-sm font-semibold text-primary dark:text-chart-1">Pergunta {index + 1} de {questions.length}</span>
        <h4 aria-live="polite" className="text-lg leading-snug font-semibold @min-[38rem]:text-xl">{question.prompt}</h4>
        {question.options.map((answer, i) => {
          const right = answered && i === question.answer
          const wrong = choice === i && !correct
          return (
            <Button
              key={answer}
              variant="outline"
              aria-pressed={choice === i}
              aria-disabled={answered}
              onClick={() => {
                if (answered) return
                setChoice(i)
                if (i === question.answer) setScore(score + 1)
              }}
              className={cn(
                "h-auto w-full justify-start gap-3 bg-card p-3 text-left text-base whitespace-normal dark:bg-card",
                right && "border-primary/60 bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary dark:border-chart-2 dark:bg-primary/20 dark:text-chart-1 dark:hover:bg-primary/20 dark:hover:text-chart-1",
                wrong && "border-destructive/60 bg-destructive/10 text-destructive hover:bg-destructive/10 hover:text-destructive dark:bg-destructive/10 dark:hover:bg-destructive/10"
              )}
            >
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-sm">
                {right ? <Check aria-label="Correta" /> : wrong ? <X aria-label="Incorreta" /> : "ABC"[i]}
              </span>
              {answer}
            </Button>
          )
        })}
      </div>
      <div aria-live="polite">
        {answered && (
          <div ref={(node) => node?.scrollIntoView({ block: "nearest" })} className="grid scroll-mb-3 justify-items-start gap-4">
            <p className="leading-relaxed text-foreground/80">
              <strong className={correct ? "text-primary dark:text-chart-1" : "text-destructive"}>
                {correct ? "Acertou!" : `A resposta é a letra ${"ABC"[question.answer]}.`}
              </strong>{" "}{question.reason}
            </p>
            <Button size="lg" onClick={() => {
              setChoice(null)
              setIndex(index + 1)
            }}>
              {index === questions.length - 1 ? "Ver resultado" : "Próxima pergunta"} <ArrowRight />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

import { useState } from "react"
import { orderSteps } from "../content/order-steps"
import type { Chapter } from "../types"
import { InventoryLesson } from "./inventory-lesson"
import { LessonPlayer } from "./lesson-player"
import { OrderDiagram } from "./order-diagram"
import { PracticeLesson } from "./practice-lesson"
import { Quiz } from "./quiz"
import { TransactionLesson } from "./transaction-lesson"

export function ChapterContent({ chapter }: { chapter: Chapter }) {
  const [selected, setSelected] = useState(0)
  if (chapter.id === "quiz") return <Quiz />
  if (chapter.id === "inventory") return <InventoryLesson />
  if (chapter.id === "practice") return <PracticeLesson />
  if (chapter.id === "transaction") {
    return <TransactionLesson options={chapter.options} selected={selected} onSelect={setSelected} />
  }
  const steps = orderSteps(chapter.id, selected === 1)
  return (
    <LessonPlayer
      steps={steps}
      options={"options" in chapter ? chapter.options : undefined}
      selected={selected}
      onSelect={setSelected}
    >
      {(step) => <OrderDiagram frame={steps[step]} topic={chapter.id} returning={step === steps.length - 1} />}
    </LessonPlayer>
  )
}

export type WorkflowStep = 1 | 2 | 3

interface WorkflowStepperProps {
  step: WorkflowStep
  onStepChange: (step: WorkflowStep) => void
}

const labels = ['อัปโหลดสลิป', 'ตรวจสอบและแก้ไข', 'อนุมัติและบันทึก']

export function WorkflowStepper({ step, onStepChange }: WorkflowStepperProps) {
  return (
    <nav className="stepper" aria-label="ขั้นตอนการบันทึกสลิป">
      <ol>
        {([1, 2, 3] as const).map((item) => {
          const isComplete = step > item
          return (
            <li key={item}>
              <button
                type="button"
                className={`step-button${step === item ? ' is-current' : ''}${isComplete ? ' is-complete' : ''}`}
                aria-current={step === item ? 'step' : undefined}
                disabled={item > step}
                onClick={() => onStepChange(item)}
              >
                <span className="step-number" aria-hidden="true">
                  {isComplete ? 'check' : item}
                </span>
                <span className="step-label"><span className="step-index">{item}.</span> {labels[item - 1]}</span>
              </button>
              {item < 3 && <span className="step-divider" aria-hidden="true">chevron_right</span>}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

import React from "react";
import styles from "./progress-steps.module.css";
export type Step = {
  title: string;
  description: string;
};

type ProgressStepsProps = {
  steps: Step[];
  currentStep: number; // 1-based index
};

const ProgressStepsComponent: React.FC<ProgressStepsProps> = ({ steps, currentStep }) => {
  return (
   <div className={styles.t_steps_row}>
      <div className={styles["steps-container"]}>
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          let statusClass = styles.upcoming;

          if (stepNumber < currentStep) statusClass = styles.completed;
          else if (stepNumber === currentStep) statusClass = styles.active;

          return (
            <div key={index} className={`${styles.step} ${statusClass}`}>
              <div className={styles["step-indicator"]}>
                <div className={`${styles.circle}`}>
                  {stepNumber}
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`${styles.line} ${stepNumber + 1 < currentStep ? styles.lineCompleted : styles.lineUpcoming
                      }`}
                  ></div>
                )}
              </div>
              <div className={styles["step-content"]}>
                <span className={styles["step-title"]}>{step.title}</span>
                <span className={styles["step-desc"]}>{step.description}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProgressStepsComponent;
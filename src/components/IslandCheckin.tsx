import { useState } from "react";
import { scorePhq4 } from "../clinical/cbtEngine";
const items = [
  "感到紧张、焦虑或心神不宁",
  "无法停止或控制担忧",
  "做事时提不起劲或没有兴趣",
  "感到心情低落、沮丧或绝望",
];
const options = ["完全没有", "有几天", "一半以上天数", "几乎每天"];
export function IslandCheckin({ onUse }: { onUse: (s: string) => void }) {
  const [answers, setAnswers] = useState<(number | null)[]>([
    null,
    null,
    null,
    null,
  ]);
  const [show, setShow] = useState(false);
  const done = answers.every((n) => n !== null);
  const result =
    show && done
      ? scorePhq4(answers as [number, number, number, number])
      : null;
  return (
    <div className="checkin">
      <p>
        回想过去两周，下列情况出现得有多频繁？这份 PHQ-4
        轻自评供自我观察，诊断需要由专业人员完成。
      </p>
      {items.map((item, i) => (
        <fieldset key={item}>
          <legend>
            {i + 1}. {item}
          </legend>
          <div>
            {options.map((opt, k) => (
              <label key={opt} className={answers[i] === k ? "chosen" : ""}>
                <input
                  type="radio"
                  name={"q" + i}
                  checked={answers[i] === k}
                  onChange={() => {
                    setAnswers((a) => a.map((v, j) => (j === i ? k : v)));
                    setShow(false);
                  }}
                />
                {opt}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {result ? (
        <section className="result" aria-live="polite">
          <h3>你的自评记录 · {result.totalScore} / 12</h3>
          <p>
            焦虑条目 {result.anxietyScore} / 6，低落条目{" "}
            {result.depressionScore} / 6。
            {result.recommendProfessional
              ? "如果这些感受持续影响生活，可以考虑和专业人员谈谈。"
              : "你可以把感受记下来，过些时候再回来看看。"}
          </p>
          <button
            className="primary"
            onClick={() =>
              onUse(
                "我的 PHQ-4 自评记录是 " +
                  result.totalScore +
                  "/12，我想聊聊这两周的感受。",
              )
            }
          >
            带着记录聊一聊
          </button>
        </section>
      ) : (
        <button
          disabled={!done}
          className="primary"
          onClick={() => setShow(true)}
        >
          查看自评记录（{answers.filter((a) => a !== null).length}/4）
        </button>
      )}
    </div>
  );
}

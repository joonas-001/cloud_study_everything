"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Walkthrough } from "./lesson";
import { advance, choose, exampleKey, firstMaximum, parseProgress, rounds, start, type Progress } from "./max-example";
import styles from "./learning-workspace.module.css";

function restore() {
  try {
    if (["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname)) {
      const progress = parseProgress(sessionStorage.getItem(exampleKey));
      return { progress: progress ?? start, durable: true, restored: !!progress };
    }
  } catch { /* This exercise also works without browser storage. */ }
  return { progress: start, durable: false, restored: false };
}

type Help = "hint" | "index" | "tie" | "demo";

export function MaxPractice({ english, openCourse }: { english: boolean; openCourse: () => void }) {
  const [{ progress, durable, restored }, setState] = useState(restore);
  const [help, setHelp] = useState<Help | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const choices = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (help) panel.current?.focus();
  }, [help]);
  const { round, choice, assisted, retried } = progress;
  const values = rounds[round];
  const answer = firstMaximum(values);
  const maximum = values[answer];
  const correct = choice === answer;
  const last = round === rounds.length - 1;
  const t = (zh: string, en: string) => english ? en : zh;

  function update(next: Progress) {
    let saved = durable;
    if (durable) {
      try {
        if (next === start) sessionStorage.removeItem(exampleKey);
        else sessionStorage.setItem(exampleKey, JSON.stringify({ scope: exampleKey, ...next }));
      } catch {
        saved = false;
        try { sessionStorage.removeItem(exampleKey); } catch { /* Storage blocked. */ }
      }
    }
    setState({ progress: next, durable: saved, restored: false });
  }

  function ask(topic: Help) {
    update({ ...progress, assisted: true });
    setHelp(topic);
  }

  function resume() {
    setHelp(null);
    choices.current?.querySelectorAll("button")[choice ?? 0]?.focus();
  }

  function feedback() {
    if (choice === null) return t("点选一个数字，看看你的判断。", "Pick a number to check your prediction.");
    if (correct) return t(
      `${retried ? "订正成功" : "选对了"}！最大值 ${maximum} 首次出现在下标 ${answer}。再遇到 ${maximum}，保留原位置。`,
      `${retried ? "Corrected" : "Correct"}! The first ${maximum} is at index ${answer}. Keep that index when you see another ${maximum}.`);
    if (values[choice] === maximum) return t(
      `你找到了最大值 ${maximum}。它在下标 ${choice} 之前也出现过，向左找找看。`,
      `You found the maximum, ${maximum}. It also appears before index ${choice}. Try looking to the left.`);
    return t(`下标 ${choice} 的 ${values[choice]} 比 ${maximum} 小。再选一次，留意哪个 ${maximum} 先出现。`,
      `At index ${choice}, ${values[choice]} is smaller than ${maximum}. Try again. Which ${maximum} comes first?`);
  }

  const hints = [
    t("从左往右看。先记下第一个数和下标，只有遇到更大的数才换位置。", "Scan from the left. Keep the first index until you see a larger number."),
    t("负数也按大小比较。越接近 0 的负数越大，别把 0 当成数组里的数。", "A negative number closer to zero is larger. Zero itself is not in this list."),
    t("前两个数相等，别急着停。看完所有数字，再回想最大值第一次出现的位置。", "The first two numbers tie. Keep going and track the first time you see the largest value."),
  ];
  const questions = {
    hint: t("给我提示", "Hint"),
    index: t("下标是什么？", "What is an index?"),
    tie: t("相等时怎么办？", "What if they tie?"),
    demo: t("看分步演示", "Watch demo (Chinese)"),
  };
  const next = () => {
    update(advance(progress));
    heading.current?.focus();
  };

  return (
    <section className={styles.practice} aria-labelledby="example-title">
      <div className={styles.meta}>
        <span>{t("算法基础 · 随堂练习", "Algorithms · Quick practice")}</span>
        <span>{round + 1} / {rounds.length}
          <span className={styles.track} aria-hidden="true">{rounds.map((_, i) =>
            <i key={i} data-active={i <= round} />)}</span>
        </span>
      </div>
      <h2 id="example-title" tabIndex={-1} ref={heading}>
        {[
          t("两个 7，该留下哪一个？", "Which 7 should you keep?"),
          t("换成负数，怎么选？", "What about negative numbers?"),
          t("先遇到的数一定最大吗？", "Is the first number the largest?"),
        ][round]}
      </h2>
      <p>{t("从左往右看，选出最大值第一次出现的位置。", "Scan left to right. Select the first occurrence of the largest number.")}</p>
      <div ref={choices} className={styles.plot} role="group" aria-label={t("选择下标", "Choose an index")}>
        {values.map((value, index) => (
          <button key={index} type="button" aria-pressed={choice === index} aria-disabled={correct}
            data-result={choice === index ? (correct ? "right" : "wrong") : undefined}
            aria-label={t(`下标 ${index}，数值 ${value}`, `Index ${index}, value ${value}`)}
            onClick={() => {
              if (!correct) {
                setHelp(null);
                update(choose(progress, index));
              }
            }}>
            <b>{value}</b>
            <span>{t("下标", "Index")} {index}</span>
          </button>
        ))}
      </div>
      <div className={styles.feedback} role="status" data-tone={choice === null ? "ready" : correct ? "right" : "wrong"}>
        <span aria-hidden="true">{choice === null ? "→" : correct ? "✓" : "↺"}</span>
        {feedback()}
      </div>
      {correct ? (
        <div className={styles.done}>
          {last && <strong>{assisted ? t("已借助提示完成三组练习", "Three rounds completed with help") :
            t("已完成三组练习", "Three rounds completed")}</strong>}
          <button type="button" className="primary-button" onClick={next}>
            {last ? t("重新练习", "Try again") : t("下一组", "Next round")}
          </button>
        </div>
      ) : (
        <div className={styles.help}>
          <strong>{t("本地提示 · 未使用 AI", "Local guidance · No AI")}</strong>
          <div className={styles.questions}>
            {(["hint", "index", "tie", "demo"] as const).map(topic =>
              (topic !== "demo" || round === 0) && <button type="button" key={topic}
                aria-expanded={help === topic} onClick={() => help === topic ? resume() : ask(topic)}>
                {questions[topic]}
              </button>)}
          </div>
          {help && <div ref={panel} className={styles.answer} tabIndex={-1} role="region" aria-label={questions[help]}
            onKeyDown={event => { if (event.key === "Escape") resume(); }}>
            <div className={styles.question}>{questions[help]}</div>
            <strong>{t("本地讲解", "Local explanation")}</strong>
            {help === "demo" ? <div lang="zh-CN"><Walkthrough clip="max" title="第一个最大值" onReturn={resume} /></div> :
              <p>{help === "hint" ? hints[round] : help === "index" ?
                t(`下标是位置编号，从 0 开始。这里第一个数是 ${values[0]}，它的下标是 0。`,
                  `An index counts positions from zero. The first value, ${values[0]}, has index 0.`) :
                t("相等时保留原位置。如果每次相等都更新，最后记住的就是最后一次出现的位置。",
                  "Keep the earlier index on a tie. Updating on every tie would return the last occurrence.")}</p>}
            <button type="button" className="text-button" onClick={resume}>{t("回到练习", "Back to practice")}</button>
          </div>}
        </div>
      )}
      <footer className={styles.foot}>
        <div>
          {assisted && <span>{t("已用提示 · ", "Help used · ")}</span>}
          {restored ? t("已恢复本标签页进度", "Resumed in this tab") :
            !durable ? t("仅本页有效，刷新后无法恢复", "This page only. Reloading loses progress.") :
            t("进度仅保留在本标签页", "Progress stays in this tab")}
          <br />{t("不写入学习记录，不计入独立掌握。", "No course record or credit for independent mastery.")}
        </div>
        <button type="button" onClick={openCourse}>{t("进入课程与计划", "Open course & plan")} →</button>
      </footer>
    </section>
  );
}

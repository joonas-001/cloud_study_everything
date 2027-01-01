import { SectionChoice } from "./section-group";
import { useEffect, useId, useRef, useState } from "react";
import type { LearningActivityResponse } from "@/generated/api-schema";

type Step = { at: number; label: string; explanation: string };

const walkthroughs = {
  loop: [
    { at: 0, label: "总和从 0 开始", explanation: "把 3 个数加起来，先把总和设为 0。" },
    { at: 4, label: "加上 4", explanation: "读到第一个数 4，总和变成 4。" },
    { at: 8, label: "加上 7", explanation: "再加上 7，总和变成 11。" },
    { at: 12, label: "加上 2", explanation: "最后加上 2，得到 13。循环结束。" },
  ],
  array: [
    { at: 0, label: "从下标 0 开始", explanation: "数组里有 3 个数，位置从 0 开始编号。" },
    { at: 4, label: "读取下标 0", explanation: "下标 0 对应第一个数，读到 4。" },
    { at: 8, label: "读取下标 1", explanation: "下标加 1，读到第二个数 7。" },
    { at: 12, label: "读取下标 2", explanation: "读完下标 2 就停，下标 3 已经越界。" },
  ],
  growth: [
    { at: 0, label: "读取 2 条记录", explanation: "2 条记录各读一次，一共要读 2 次。" },
    { at: 4, label: "读取 4 条记录", explanation: "增至 4 条，每条仍只读一次，一共 4 次。" },
    { at: 8, label: "逐条比较", explanation: "每条都与 4 条记录比较（含自身），一共比较 16 次。" },
    { at: 12, label: "比较 8 条记录", explanation: "记录从 4 条增到 8 条，比较次数从 16 增到 64。" },
  ],
  links: [
    { at: 0, label: "找到数组起点", explanation: "数组的格子紧挨着，可以利用起点和每格大小定位。" },
    { at: 4, label: "直接读取下标 2", explanation: "从起点跨过两格，直接读到下标 2 的数。" },
    { at: 8, label: "从链表头开始", explanation: "从链表首节点出发，沿箭头找下一个节点。" },
    { at: 12, label: "走到第三个节点", explanation: "走过两条连接，才找到第 3 个数。" },
  ],
  max: [
    { at: 0, label: "看三个数", explanation: "从左到右读 7、4、7，下标依次是 0、1、2。" },
    { at: 4, label: "记住第一个 7", explanation: "先记下第一个数 7 和它的位置 0。" },
    { at: 8, label: "比较 4 和 7", explanation: "4 小于 7，保留之前记下的最大值和位置。" },
    { at: 12, label: "比较第二个 7", explanation: "第二个 7 和当前最大值相等。" },
  ],
} satisfies Record<string, readonly Step[]>;

type Clip = keyof typeof walkthroughs;
const clipLength = 16;
const predictionTime = walkthroughs.max[3].at - 0.35;
const mathSteps = ["从 8 张卡片开始。", "排除一半，剩 4 张。", "再排除一半，剩 2 张。", "第三次排除一半，剩 1 张。"];

export function Walkthrough({ clip, title, onReturn }: { clip: Clip; title: string; onReturn?: () => void }) {
  const player = useRef<HTMLVideoElement>(null);
  const result = useRef<HTMLParagraphElement>(null);
  const guessName = useId();
  const [seconds, setSeconds] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [guess, setGuess] = useState("");
  const [revealed, setRevealed] = useState(false);
  const steps = walkthroughs[clip];
  const isPrediction = clip === "max";
  const limit = isPrediction && !revealed ? predictionTime : clipLength;
  const waitingForGuess = isPrediction && !revealed && seconds >= predictionTime - 0.01;
  const stepIndex = steps.findLastIndex((step) => step.at <= seconds);
  const activeStep = steps[Math.max(0, stepIndex)];

  function seek(position: number) {
    const time = Math.min(Math.max(0, position), limit);
    if (player.current) {
      player.current.pause();
      if (player.current.readyState > 0) player.current.currentTime = time;
    }
    setSeconds(time);
  }

  function togglePlayback() {
    const video = player.current;
    if (!video || waitingForGuess) return;
    if (!video.paused) {
      video.pause();
      return;
    }
    if (video.ended) video.currentTime = 0;
    void video.play().catch((reason: unknown) => {
      if (reason instanceof DOMException && reason.name === "AbortError") return;
      setFailed(true);
      setPlaying(false);
    });
  }

  function syncTime(video: HTMLVideoElement) {
    if (video.currentTime > limit) {
      video.pause();
      video.currentTime = limit;
    }
    setSeconds(Math.min(video.currentTime, limit));
  }

  useEffect(() => {
    const video = player.current;
    if (!video || !playing || !isPrediction || revealed) return;

    let frame = 0;
    const checkPrediction = () => {
      if (video.currentTime >= predictionTime) {
        video.pause();
        video.currentTime = predictionTime;
        setSeconds(predictionTime);
      } else {
        frame = requestAnimationFrame(checkPrediction);
      }
    };
    frame = requestAnimationFrame(checkPrediction);
    return () => cancelAnimationFrame(frame);
  }, [playing, isPrediction, revealed]);

  useEffect(() => {
    if (revealed) result.current?.focus({ preventScroll: true });
  }, [revealed]);

  function reveal() {
    if (!guess || !waitingForGuess) return;
    const time = walkthroughs.max[3].at;
    setRevealed(true);
    setSeconds(time);
    if (player.current && player.current.readyState > 0) {
      player.current.currentTime = time;
    }
  }

  return (
    <div className="walkthrough">
      {!failed ? (
        <>
          <video ref={player} playsInline preload="metadata" aria-label={title}
            disablePictureInPicture disableRemotePlayback src={`/lessons/${clip}.webm`}
            onLoadedMetadata={(event) => { event.currentTarget.currentTime = seconds; setReady(true); }}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onTimeUpdate={(event) => syncTime(event.currentTarget)}
            onSeeked={(event) => syncTime(event.currentTarget)}
            onError={() => { setFailed(true); setPlaying(false); }} />
          <div className="lesson-player-controls">
            <button className="text-button" type="button" onClick={togglePlayback} disabled={!ready || waitingForGuess}>
              {playing ? "暂停演示" : "播放演示"}
            </button>
            <input type="range" aria-label="演示进度" aria-valuetext={`第 ${stepIndex + 1} 步，${seconds.toFixed(1)} 秒`}
              min={0} max={limit} step={0.05} value={seconds} disabled={!ready}
              onChange={(event) => seek(event.currentTarget.valueAsNumber)} />
          </div>
        </>
      ) : (
        <p role="status">视频暂时无法播放，可以按步骤阅读说明。</p>
      )}

      <div className="lesson-steps" role="group" aria-label="分步讲解">
        {steps.map((step, index) => (
          <button type="button" key={step.at} aria-label={`第 ${index + 1} 步，${step.label}`}
            aria-current={step === activeStep ? "step" : undefined}
            onClick={() => seek(step.at)}>
            {index + 1}
          </button>
        ))}
      </div>
      <div className="step-description" aria-live="polite"><strong>第 {Math.max(0, stepIndex) + 1} 步 · </strong>{activeStep.explanation}</div>

      {waitingForGuess ? (
        <fieldset className="lesson-prediction">
          <legend>还没比较第二个 7。猜一猜，最大值第一次出现的下标是哪一个？</legend>
          <div className="lesson-prediction__choices">
            {["0", "2"].map((index) => (
              <label key={index}>
                <input type="radio" name={guessName} value={index} checked={guess === index}
                  onChange={(event) => setGuess(event.currentTarget.value)} />
                下标 {index}
              </label>
            ))}
          </div>
          <button className="primary-button" type="button" disabled={!guess} onClick={reveal}>看结果</button>
        </fieldset>
      ) : null}
      {revealed ? (
        <div className="lesson-result">
          <p ref={result} tabIndex={-1}>
            {guess === "0" ? "猜对了。" : ""}最大值是 7，首次出现在下标 0。
            相等时不换位置，只有遇到更大的数才更新。
          </p>
          {onReturn ? <button type="button" className="text-button" onClick={onReturn}>我来试试</button> :
            <a className="text-button" href="#lesson-practice">我来试试</a>}
        </div>
      ) : null}
    </div>
  );
}

const lessons: Record<string, { title: string; clip?: Clip; text: string; example?: string }> = {
  "programming-remediation": {
    title: "循环怎样把数字加起来？", clip: "loop",
    text: "先把总和设为 0，每读一个数就加到总和里。读完 4、7、2，得到 13。一个数都没有时，循环不会执行，总和还是 0。",
    example: "total = 0\nfor x in [4, 7, 2]:\n    total += x",
  },
  "programming-study": {
    title: "用 C++ 和 Python 逐个读取数组", clip: "array",
    text: "两种语言都从 0 开始编号，所以长度为 3 的数组只能读第 0、1、2 格。只关心数值时，可以直接逐个读取。C++ 可以用 const 引用传数组，Python 可以直接传入列表。",
    example: "// C++\nvoid show(const std::vector<int>& a) {\n  for (int x : a) std::cout << x << ' ';\n}\n\n# Python\ndef show(a):\n    for x in a:\n        print(x, end=' ')",
  },
  "math-remediation": {
    title: "数据越多，步骤就越多吗？",
    text: "每次排除一半，8 张减到 1 张需要 3 次，所以 log₂ 8 = 3。若每张都和之前的卡片比较，一共要比 0 + 1 + … + 7 = 28 次。",
  },
  "complexity-study": {
    title: "怎样估算程序要做多少工作？", clip: "growth",
    text: "用 n 表示记录条数。读一遍要 n 步，记作 O(n)。每条都和所有记录比一遍要 n² 步，记作 O(n²)。如果有约 log₂ n 轮，每轮读 n 条，总量是 O(n log n)。这些符号描述增长的上界。",
    example: "找最大值时，最坏也只需读一遍。\n时间 O(n) · 只记当前最大值和位置，额外空间 O(1)。",
  },
  "structure-study": {
    title: "数组和链表，找一个数有什么不同？", clip: "links",
    text: "数组可以按下标直接定位。找链表第 k 个节点通常要从头走。拿到前一个节点后，单链表插入只需改动连接；数组中间插入通常得挪动后面的元素。",
  },
};

const titles: Record<string, string> = {
  "checkpoint-cpp-code": "用 C++ 找到第一个最大值",
  "checkpoint-python-code": "用 Python 找到第一个最大值",
  "checkpoint-transfer": "为一组记录选择存储方式",
  "checkpoint-correction": "找出链表描述中的错误",
  "retention-review-template": "复习 · 用 C++ 找最大值",
};

export function lessonTitle(activity: LearningActivityResponse) {
  const id = activity.template_activity_id.split(":")[0];
  return lessons[id]?.title ?? titles[id] ?? activity.title;
}

export function Lesson({ activity }: { activity: LearningActivityResponse }) {
  const id = activity.template_activity_id.split(":")[0];
  const lesson = lessons[id];
  const isMaxPractice = id === "checkpoint-python-code" || id === "checkpoint-cpp-code";

  if (isMaxPractice) {
    return (
      <div className="lesson-content">
        <SectionChoice className="lesson-fold" open label="查看演示示例">
          <Walkthrough clip="max" title={lessonTitle(activity)} />
        </SectionChoice>
        <p>{id === "checkpoint-python-code"
          ? "读入 n 和 n 个整数。没有数字时输出 EMPTY，否则输出最大值和它第一次出现的下标（从 0 开始）。再比较 Python 和 C++ 的容器、整数和运行效率。"
          : activity.prompt}</p>
      </div>
    );
  }

  if (!lesson) return <p>{activity.prompt}</p>;

  if (!lesson.clip) {
    return (
      <div className="lesson-content">
        <ol className="lesson-static-steps">{mathSteps.map((step) => <li key={step}>{step}</li>)}</ol>
        <p>{lesson.text}</p>
      </div>
    );
  }

  return (
    <div className="lesson-content">
      <Walkthrough clip={lesson.clip} title={lesson.title} />
      <SectionChoice className="lesson-fold" label="查看完整讲解">
        <p>{lesson.text}</p>
        {lesson.example ? <pre>{lesson.example}</pre> : null}
      </SectionChoice>
    </div>
  );
}

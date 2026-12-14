import { useRef, useState } from "react";
import type { LearningActivityResponse } from "@/generated/api-schema";

const captions: Record<string, string[]> = {
  "loop": [
    "把 3 个数加起来，先把总和设为 0。",
    "循环读到第一个数 4，总和变成 4。",
    "再读一个数 7，把它加到总和里。",
    "最后加上 2，得到 13。循环结束。"
  ],
  "array": [
    "数组里有 3 个数，位置从 0 开始编号。",
    "下标 0 对应第一个数，读到 4。",
    "下标加 1，读到第二个数 7。",
    "读完下标 2 就停。下标 3 已经越界。"
  ],
  "growth": [
    "假设有 2 条记录，每条读一次，一共 2 次。",
    "记录增至 4 条，读一遍也只需 4 次。",
    "如果每条都和所有记录比一次，包括自己呢？",
    "4 条要比 16 次。若有 8 条，就要比 64 次。"
  ],
  "links": [
    "数组的格子紧挨着，已知起点和每格大小。",
    "从起点跨过两格，直接读到下标 2 的数。",
    "链表只给出第一个节点，要沿箭头找下一个。",
    "走过两条连接，才找到第 3 个数。"
  ],
  "max": [
    "先检查有没有数。这里有 3 个数。",
    "先记住第一个数 7，位置是 0。",
    "读到 4，比 7 小，保留原来的记录。",
    "又遇到 7。只有更大才更新，所以位置仍是 0。"
  ]
};

function Walkthrough({ video, title }: { video: string; title: string }) {
  const player = useRef<HTMLVideoElement>(null);
  const [step, setStep] = useState(0);
  const lines = captions[video];
  return (
    <div className="walkthrough">
      <video
        ref={player} controls playsInline preload="metadata" aria-label={title}
        src={"/lessons/" + video + ".webm"}
        onTimeUpdate={event => setStep(Math.min(lines.length - 1, Math.floor(event.currentTarget.currentTime / 4)))}
      />
      <div className="lesson-steps" role="group" aria-label="分步讲解">
        {lines.map((line, index) => (
          <button
            type="button" key={line} aria-label={`第 ${index + 1} 步，${line}`}
            aria-current={step === index ? "step" : undefined}
            onClick={() => {
              if (!player.current) return;
              player.current.pause();
              player.current.currentTime = index * 4 + 1.6;
              setStep(index);
            }}
          >{index + 1}</button>
        ))}
      </div>
      <div className="step-description">{lines[step]}</div>
    </div>
  );
}

const lessons: Record<string, { title: string; video: string; text: string; example?: string }> = {
  "programming-remediation": {
    title: "循环怎样把数字加起来？", video: "loop",
    text: "把变量想成一张可以擦写的便签。先写下 0，每读一个数，就把便签上的数加上它，再写回去。读完 4、7、2，便签上就是 13。如果一个数都没有，循环一次也不执行，总和还是 0。",
    example: "total = 0\nfor x in [4, 7, 2]:\n    total += x",
  },
  "programming-study": {
    title: "用 C++ 和 Python 逐个读取数组", video: "array",
    text: "下标就是位置编号。两种语言都从 0 开始数，所以长度为 3 的数组只能读第 0、1、2 格。只关心数值时，可以直接逐个读取。把数组传给函数时，C++ 的 const 引用能避免复制，也防止误改。Python 直接传入列表即可。",
    example: "// C++\nvoid show(const std::vector<int>& a) {\n  for (int x : a) std::cout << x << ' ';\n}\n\n# Python\ndef show(a):\n    for x in a:\n        print(x, end=' ')",
  },
  "math-remediation": {
    title: "数据越多，步骤就越多吗？", video: "growth",
    text: "想象在 8 张排好序的卡片里猜一个数。每次排除一半，8 → 4 → 2 → 1，三次就只剩一张。这就是 log₂ 8 = 3。换成每张都和之前的卡片比较，一共要比 0 + 1 + … + 7 = 28 次。",
  },
  "complexity-study": {
    title: "怎样估算程序要做多少工作？", video: "growth",
    text: "用 n 表示记录条数。读一遍要 n 步，记作 O(n)。每条都和所有记录比一遍要 n² 步，记作 O(n²)。如果每轮读 n 条，共做约 log₂ n 轮，就是 O(n log n)。这些符号描述增长的上界，不是运行秒数。",
    example: "找最大值时，最坏也只需读一遍。\n时间 O(n) · 只记当前最大值和位置，额外空间 O(1)。",
  },
  "structure-study": {
    title: "数组和链表，找一个数有什么不同？", video: "links",
    text: "数组像一排等宽的抽屉，可以按编号直接定位，连续读取也更容易利用缓存。链表像一串路标，每个节点还得存下一个节点的位置。找第 k 个节点通常要从头走，但已拿到前一个节点时，单链表插入只需改几条连接。数组中间插入通常得挪动后面的元素。",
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
  if (!lesson) {
    const code = id === "checkpoint-python-code" || id === "checkpoint-cpp-code";
    return <>
      <p>{id === "checkpoint-python-code"
        ? "读入 n 和 n 个整数。没有数字时输出 EMPTY，否则输出最大值和它第一次出现的下标（从 0 开始）。再比较 Python 和 C++ 的容器、整数和运行效率。"
        : activity.prompt}</p>
      {code && <details className="lesson-fold"><summary>看一个例子</summary>
        <Walkthrough video="max" title="相同的最大值要记哪一个？" />
        <p>输入 3 个数 7、4、7，输出 7 0。第二个 7 和第一个一样大，保留原来的位置。</p>
      </details>}
    </>;
  }
  return <div className="lesson-content">
    <Walkthrough video={lesson.video} title={lesson.title} />
    <p>{lesson.text}</p>
    {lesson.example && <pre>{lesson.example}</pre>}
  </div>;
}

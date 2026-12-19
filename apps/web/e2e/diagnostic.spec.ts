import { expect, test } from "@playwright/test";

test("keeps the milestone 7C shell and real inbox state navigable", async ({ page }, testInfo) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "让学习不再枯燥", exact: true })).toBeVisible();
  await expect(page.locator(".top-nav")).toHaveCount(0);

  const skipLink = page.getByRole("link", { name: "跳到主要内容" });
  await expect(skipLink).toHaveCSS("opacity", "0");
  await expect(skipLink).toHaveCSS("clip-path", "inset(50%)");
  await expect(page.locator(".study-card")).toBeVisible();
  await expect(page.getByRole("button", { name: "复习", exact: true })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("m7c-today-home.png"), fullPage: true });
  await page.keyboard.press("Tab");
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toHaveCSS("opacity", "1");
  await expect(skipLink).toHaveCSS("clip-path", "none");
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();

  const viewportWidth = page.viewportSize()?.width ?? 1280;
  if (viewportWidth <= 760) {
    const mobileNavigation = page.getByRole("navigation", { name: "移动端主导航" });
    await expect(mobileNavigation).toBeVisible();
    await expect(page.getByLabel("应用导航")).toBeHidden();
    await expect(mobileNavigation.getByRole("link", { name: "首页" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(mobileNavigation.getByRole("link")).toHaveText(["首页", "目标", "学习", "记录"]);
    await mobileNavigation.getByRole("link", { name: "记录" }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: "学习记录", exact: true }),
    ).toBeVisible();
    await expect(
      page
        .getByRole("heading", { name: "暂无记录" })
        .or(page.getByRole("heading", { name: "练习记录" })),
    ).toBeVisible();
    await mobileNavigation.getByRole("link", { name: "目标" }).click();
  } else {
    const desktopNavigation = page.getByRole("navigation", { name: "主导航" });
    await expect(desktopNavigation).toBeVisible();
    await expect(page.getByRole("navigation", { name: "移动端主导航" })).toBeHidden();
    await expect(desktopNavigation.getByRole("link", { name: "首页" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await desktopNavigation.getByRole("link", { name: "学习记录" }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: "学习记录", exact: true }),
    ).toBeVisible();
    await expect(
      page
        .getByRole("heading", { name: "暂无记录" })
        .or(page.getByRole("heading", { name: "练习记录" })),
    ).toBeVisible();
    await desktopNavigation.getByRole("link", { name: "学习目标" }).click();
  }

  await expect(page.getByRole("heading", { level: 1, name: "学习目标", exact: true })).toBeVisible();
  await page.goto("/evidence");
  await page.goto("/more");
  await expect(page).toHaveURL(/\/goals$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/evidence$/);

  await page.goto("/inbox");
  await expect(page.locator("nav [aria-current=page]")).toHaveCount(0);
  await expect(page.getByRole("region", { name: "通知列表" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "通知", level: 1 })).toBeVisible();
  await expect(page.getByRole("group", { name: "筛选通知" }).getByRole("button")).toHaveText([
    "全部", "未读", "待确认", "待处理", "学习动态", "系统通知", "其他通知",
  ]);
});

test("returns review focus to the visible trigger and clears the footer above the mobile bar", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.goto("/goals");
  await expect(page.locator("#desktop-links li:not(.home-notifications)")).toHaveText([
    "首页", "学习目标", "我的学习", "复习", "学习记录",
  ]);
  const review = page.getByRole("dialog", { name: "复习安排" });
  await expect(page.locator("#review-progress")).toHaveCount(1);
  await page.getByRole("button", { name: "复习", exact: true }).click();
  await expect(review).toBeVisible();

  await page.setViewportSize({ width: 390, height: 720 });
  const mobileTrigger = page.locator(".mobile-home-actions").getByRole("button", { name: "复习", exact: true });
  await expect(mobileTrigger).toBeVisible();
  await review.getByRole("button", { name: "关闭" }).click();
  await expect(mobileTrigger).toBeFocused();

  await page.goto("/settings");
  await expect(page.locator("nav [aria-current=page]")).toHaveCount(0);
  await expect(page.locator(".study-shortcuts")).toHaveCount(0);
  await page.goto("/");
  const footer = page.locator(".study-shortcuts");
  const getApp = footer.getByRole("button", { name: "获取 APP" });
  await expect(getApp).toBeVisible();
  const mobileNavigation = page.getByRole("navigation", { name: "移动端主导航" });
  await expect.poll(async () => {
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const button = await getApp.boundingBox();
    const navigation = await mobileNavigation.boundingBox();
    return !!button && !!navigation && button.y >= 0 && button.y + button.height <= navigation.y;
  }).toBe(true);

  await getApp.click();
  const download = page.getByRole("dialog", { name: "App暂未发布" });
  await expect(download.getByText(/继续在手机浏览器中使用/)).toBeVisible();
  await expect(download.getByRole("progressbar")).toHaveCount(0);
});

test("keeps the shell usable at an effective 200% zoom", async ({ page }) => {
  const viewport = page.viewportSize();
  if (!viewport) {
    throw new Error("The 200% zoom check requires a configured viewport.");
  }

  await page.setViewportSize({
    width: Math.floor(viewport.width / 2),
    height: viewport.height,
  });
  await page.goto("/");

  await expect(page.getByRole("navigation", { name: "移动端主导航" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "让学习不再枯燥", exact: true })).toBeVisible();
  await expect(page.locator(".study-card")).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    )
    .toBe(true);
});

test("applies the milestone 7E accessibility baseline", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/settings#email");

  const saveButton = page.getByRole("button", { name: "保存设置" });
  await expect(saveButton).toBeVisible();
  await expect(saveButton).toBeEnabled();
  await saveButton.focus();
  await expect(saveButton).toBeFocused();
  await expect(saveButton).toHaveCSS("outline-style", "solid");
  await expect(saveButton).toHaveCSS("outline-width", "3px");
  const transitionDurationSeconds = await saveButton.evaluate((element) => {
    const value = getComputedStyle(element).transitionDuration;
    return value.endsWith("ms") ? Number.parseFloat(value) / 1000 : Number.parseFloat(value);
  });
  expect(transitionDurationSeconds).toBeLessThanOrEqual(0.001);

  await page.getByRole("checkbox", { name: /开启邮件提醒/ }).check();
  const recipient = page.getByLabel("收件邮箱");
  await recipient.fill("not-an-email");
  expect(
    await recipient.evaluate((element) => (element as HTMLInputElement).validity.valid),
  ).toBe(false);
  const smtpPassword = page.getByLabel("SMTP 密码或应用专用密码");
  await expect(smtpPassword).toHaveAttribute("aria-describedby", "smtp-password-hint");
  await expect(page.locator("#smtp-password-hint")).toBeVisible();

  const contrast = await page.evaluate(() => {
    const styles = getComputedStyle(document.documentElement);
    const parse = (value: string) => {
      const digits = value.trim().replace("#", "");
      const hex = digits.length === 3 ? digits.replace(/./g, (digit) => digit + digit) : digits;
      return [0, 2, 4].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16));
    };
    const luminance = (value: string) => {
      const channels = parse(value).map((channel) => {
        const normalized = channel / 255;
        return normalized <= 0.03928
          ? normalized / 12.92
          : ((normalized + 0.055) / 1.055) ** 2.4;
      });
      return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    };
    const ratio = (foreground: string, background: string) => {
      const lighter = Math.max(luminance(foreground), luminance(background));
      const darker = Math.min(luminance(foreground), luminance(background));
      return (lighter + 0.05) / (darker + 0.05);
    };
    const surface = styles.getPropertyValue("--color-surface");
    return {
      body: ratio(styles.getPropertyValue("--color-text"), surface),
      muted: ratio(styles.getPropertyValue("--color-text-muted"), surface),
      action: ratio(styles.getPropertyValue("--color-action"), surface),
    };
  });
  expect(contrast.body).toBeGreaterThanOrEqual(4.5);
  expect(contrast.muted).toBeGreaterThanOrEqual(4.5);
  expect(contrast.action).toBeGreaterThanOrEqual(4.5);

  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  await expect(
    page.getByRole("heading", { level: 1, name: "设置", exact: true }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    )
    .toBe(true);
  const buttonBox = await saveButton.boundingBox();
  expect(buttonBox?.height ?? 0).toBeGreaterThanOrEqual(44);

  await page.goto("/settings#external-ai");
  const externalAiSwitch = page.getByRole("switch", { name: "允许外部 AI" });
  await expect(externalAiSwitch).toBeEnabled();
  const switchBox = await externalAiSwitch.boundingBox();
  expect(switchBox?.width ?? 0).toBeGreaterThanOrEqual(44);
  expect(switchBox?.height ?? 0).toBeGreaterThanOrEqual(44);
});

test("completes the guarded diagnostic preview and preserves corrections", async ({
  page,
}, testInfo) => {
  test.setTimeout(60_000);
  const apiBaseUrl =
    process.env.PLAYWRIGHT_API_BASE_URL ?? "http://127.0.0.1:8000";
  await page.request.put(`${apiBaseUrl}/settings/privacy`, {
    data: { external_ai_enabled: false },
  });
  await page.request.post(`${apiBaseUrl}/__e2e__/market-reset`, {
    data: { mode: "success" },
  });
  await page.goto("/diagnostic");

  await expect(
    page.getByRole("heading", { level: 1, name: "基础测评", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("switch", { name: "允许外部 AI" })).toHaveCount(0);
  await page.getByRole("button", { name: /^(开始|重新)测评$/ }).click();

  await expect(page.getByText("回答不会发送给 AI")).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath("diagnostic-preview.png"),
    fullPage: true,
  });
  await expect(
    page.getByRole("heading", {
      name: /你目前能否不依赖逐行示例/,
    }),
  ).toBeVisible();
  await page.getByLabel("你的回答").selectOption("independent-small-program");
  await page.getByRole("button", { name: "下一题" }).click();

  await expect(page.getByText("已答 1 题", { exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "继续测评" }).click();
  await expect(page.getByText("已答 1 题", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /对函数增长、对数、逻辑命题和简单求和/ }),
  ).toBeVisible();
  await page.getByText("查看之前的回答", { exact: true }).click();
  await page.getByRole("button", { name: "修正" }).click();
  await expect(page.getByText(/后面的问题可能变化/)).toBeVisible();
  await page.getByLabel("回答状态").selectOption("uncertain");
  await page.getByRole("button", { name: "保存修正" }).click();

  await expect(
    page.getByRole("heading", { name: /对函数增长、对数、逻辑命题和简单求和/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "提前结束测评" }).click();
  const endDialog = page.getByRole("dialog", { name: "结束测评？" });
  await expect(endDialog.getByText(/结束后只能查看/)).toBeVisible();
  await endDialog.getByRole("button", { name: "继续答题" }).click();
  await expect(endDialog).toBeHidden();
  await page.getByRole("button", { name: "提前结束测评" }).click();
  await endDialog.getByRole("button", { name: "确认结束测评" }).click();
  await expect(page.getByRole("heading", { name: "基础测评已结束" })).toBeVisible();
  await expect(page.getByText(/下一步可以根据回答制定学习计划/)).toBeVisible();

  await page.getByRole("link", { name: "进入学习" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "我的学习", exact: true }),
  ).toBeVisible();
  const generateButton = page.getByRole("button", {
    name: "生成学习计划",
  });
  const planningTitle = page.getByText(/调整学习计划 ·/);
  const fromLatest = page.getByRole("button", { name: "按最近一次基础测评制定学习计划" });
  async function openGenerator() {
    await expect(generateButton.or(planningTitle).or(fromLatest).first()).toBeVisible();
    if (await fromLatest.isVisible() && !(await generateButton.isVisible())) await fromLatest.click();
  }
  await openGenerator();
  if (await generateButton.isVisible()) {
    await generateButton.click();
  }
  await expect(planningTitle).toBeVisible();
  await expect(planningTitle).toContainText(/预计 \d+ 分钟/);
  await expect(page.getByRole("button", { name: "开始学习" })).toHaveCount(0);
  await page.locator(".plan-unit").filter({ hasText: "复杂度分析语言" }).getByText("学习要求与参考资料").click();
  await expect(page.getByRole("link", { name: /MIT OpenCourseWare/ }).first()).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath("learning-plan-preview.png"),
    fullPage: true,
  });
  page.once("dialog", dialog => dialog.accept());
  await page.getByRole("button", { name: "放弃学习计划草稿" }).click();
  await expect(planningTitle).toHaveCount(0);
  await openGenerator();
  await expect(generateButton).toBeVisible();
  await generateButton.click();
  await expect(planningTitle).toBeVisible();
  await page.getByRole("button", { name: "保存学习计划" }).click();
  await expect(page.locator(".plan-toast")).toContainText("学习计划已保存");
  await expect(page.locator(".plan-toast")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "站内通知" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "消息已统一到收件箱" })).toHaveCount(0);

  await page.goto("/inbox");
  await expect(page.getByRole("heading", { name: "通知", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "学习计划草稿已生成" }).first()).toBeVisible();
  const markReadButton = page.getByRole("button", { name: "标为已读" }).first();
  await expect(markReadButton).toBeVisible();
  await markReadButton.click();
  await expect(page.getByText("已读", { exact: true }).first()).toBeVisible();
  await expect(page.locator(".home-notifications a")).toHaveCount(0);
  await expect(page.locator(".home-notifications").getByRole("button", { name: "刷新通知" })).toBeVisible();
  await page.goto("/learning");
  await expect(page.getByRole("button", { name: "刷新通知" })).toHaveCount(0);
  await expect(
    page.locator(".home-notifications a:visible"),
  ).toHaveAttribute("aria-label", /通知，(全部已读|\d+ 条未读)/);

  await expect(
    page.getByRole("heading", { name: "选择学习计划" }),
  ).toBeVisible();
  const createRunButton = page.getByRole("button", { name: "开始学习" });
  await expect(createRunButton).toBeDisabled();
  await page
    .getByLabel(/我同意在隔离环境中运行练习代码/)
    .check();
  await expect(createRunButton).toBeEnabled();
  await createRunButton.click();
  await expect(page.locator(".lesson-content video")).toBeVisible();
  await page.getByText("调整今天的学习时间").click();
  await page.getByRole("button", { name: "生成今日任务" }).click();
  await expect(page.getByRole("heading", { name: "循环怎样把数字加起来？" })).toBeVisible();
  await page.getByRole("button", { name: "我已学完，继续" }).click();

  await expect(page.getByRole("heading", { name: "用 C++ 和 Python 逐个读取数组" })).toBeVisible();
  await page.getByRole("button", { name: "我已学完，继续" }).click();

  await expect(page.getByRole("heading", { name: "边界处理检查" })).toBeVisible();
  await page.getByLabel("选择处理方式").selectOption("always-read-first");
  await page.getByRole("button", { name: "提交并继续" }).click();
  await expect(page.getByRole("button", { name: "提交修改" })).toBeVisible();
  await page.getByLabel("选择处理方式").selectOption("check-empty-first");
  await page.getByRole("button", { name: "提交修改" }).click();

  await expect(page.getByRole("heading", { name: "怎样估算程序要做多少工作？" })).toBeVisible();
  await expect(page.getByRole("link", { name: "查看学习记录" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "六维证据，不是掌握百分比" })).toHaveCount(0);
  await page.getByRole("link", { name: "查看学习记录" }).click();
  await expect(page.getByRole("heading", { name: "练习记录" })).toBeVisible();
  await page.getByText("按能力查看", { exact: true }).click();
  await expect(page.getByRole("heading", { name: "六项能力记录" })).toBeVisible();
  await expect(
    page.getByLabel("证据适用范围").getByText("最近一次学习", { exact: true }),
  ).toBeVisible();
  const latestRunResponse = await page.request.get(
    `${apiBaseUrl}/learning-run-latest?skill_id=algorithm&skill_version=0.2.2`,
  );
  expect(latestRunResponse.ok()).toBe(true);
  const latestRun = (await latestRunResponse.json()) as { id: string };
  const evidenceResponse = await page.request.get(
    `${apiBaseUrl}/learning-runs/${latestRun.id}/evidence`,
  );
  expect(evidenceResponse.ok()).toBe(true);
  const evidenceSnapshot = (await evidenceResponse.json()) as {
    dimensions: Array<{
      dimension: string;
      evidence_count: number;
      evidence_level: string;
    }>;
  };
  const dimensionTitles: Record<string, string> = {
    understanding: "知识理解",
    operation: "操作能力",
    transfer: "迁移能力",
    artifact: "作品证据",
    retention: "保持程度",
    correction: "纠错能力",
  };
  const levelTitles: Record<string, string> = {
    none: "暂无记录",
    limited: "有初步记录",
    supported: "通过基础检查",
    verified: "代码测试通过",
    retained: "复习测试通过",
  };
  for (const dimension of evidenceSnapshot.dimensions) {
    const card = page
      .locator(".evidence-dimension")
      .filter({ hasText: dimensionTitles[dimension.dimension] });
    await expect(card).toContainText(levelTitles[dimension.evidence_level]);
    await expect(card).toContainText(`${dimension.evidence_count} 条`);
  }
  await expect(page.getByRole("heading", { name: "当前不能证明什么" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "能力详情" })).toBeVisible();
  await page.getByText("导出", { exact: true }).click();
  await expect(page.getByRole("button", { name: "导出 JSON" })).toBeVisible();
  await expect(page.getByRole("button", { name: "导出 CSV" })).toBeVisible();
  await expect(page.getByRole("button", { name: "本地打印" })).toBeVisible();
  await page.getByRole("button", { name: "按能力查看", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "复习方案试算" }),
  ).toBeVisible();
  await expect(page.getByText("样本不足，不形成比较结论")).toBeVisible();
  const profileResponse = await page.request.get(
    `${apiBaseUrl}/learning-runs/${latestRun.id}/capability-profile`,
  );
  expect(profileResponse.ok()).toBe(true);
  const profile = (await profileResponse.json()) as {
    privacy: { sensitive_submission_content_included: boolean };
    shadow_evaluation: { affects_tasks: boolean; status: string };
  };
  expect(profile.privacy.sensitive_submission_content_included).toBe(false);
  expect(profile.shadow_evaluation).toMatchObject({
    affects_tasks: false,
    status: "insufficient_data",
  });
  await page.screenshot({
    path: testInfo.outputPath("m8e-capability-profile.png"),
    fullPage: true,
  });
  await page.goto("/learning");
  await page.getByText("结束学习", { exact: true }).click();
  page.once("dialog", dialog => dialog.accept());
  await page.getByRole("button", { name: "结束本次学习" }).click();
  await expect(page.getByText(/本次学习已结束，无法恢复/)).toBeVisible();

  await page.goto(`/readiness?run=${latestRun.id}`);
  await expect(
    page.getByRole("heading", { name: "选择学习目标" }),
  ).toBeVisible();
  await expect(page.getByLabel("能力范围")).toHaveValue(latestRun.id);
  await page.getByLabel("当前目标").selectOption("exam");
  await expect(page.getByRole("button", { name: "保存目标" })).toBeEnabled();
  await page.getByRole("button", { name: "保存目标" }).click();
  await expect(page.getByText("已保存：准备考试")).toBeVisible();
  await expect(
    page.getByText("这是非变现目标；系统不会强制生成就业、接单或产品化建议。"),
  ).toBeVisible();
  await page.getByRole("button", { name: "看看还差什么" }).click();
  await expect(page.getByRole("heading", { name: "本次只看学习记录" })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "用模拟数据比较三种方向" }),
  ).toHaveCount(0);
  await expect(page.getByText(/这里使用模拟数据/)).toHaveCount(0);
  await expect(page.getByText("为什么这样判断", { exact: true })).toHaveCount(6);
  await expect(page.getByRole("button", { name: "复习", exact: true })).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath("readiness-exam-goal.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: "选择学习目标", exact: true }).click();
  await page.getByLabel("当前目标").selectOption("employment");
  await page.getByRole("button", { name: "保存目标" }).click();
  await expect(page.getByText("已保存：就业准备")).toBeVisible();
  await page.getByRole("button", { name: "看看还差什么" }).click();

  await page.goto(`/experiments?run=${latestRun.id}`);
  await expect(page.getByLabel("能力范围")).toHaveValue(latestRun.id);
  await expect(
    page.getByRole("heading", {
      name: "制定计划",
    }),
  ).toBeVisible();
  await expect(page.getByText("就业准备", { exact: true })).toBeVisible();
  await expect(
    page.getByText(/缺少相关记录，暂时无法记录求职行动/),
  ).toBeVisible();
  await page.getByRole("button", { name: "保存草稿并检查条件" }).click();
  await expect(page.getByText("仅可保存草稿")).toBeVisible();
  await expect(page.getByText(/还需通过相关练习的代码测试/)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "记录已投递" }),
  ).toHaveCount(0);
  await expect(page.getByText("仅记录，不代投")).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath("employment-experiment-draft.png"),
    fullPage: true,
  });

  await page.goto("/settings#external-ai");
  await page.getByRole("switch", { name: "允许外部 AI" }).click();
  await expect(page.getByRole("switch", { name: "允许外部 AI" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await page.goto("/market-research");
  await expect(
    page.getByRole("heading", {
      level: 1, name: "市场研究", exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByText("中华人民共和国国家统计局")).toBeVisible();
  await expect(page.getByText("中华人民共和国工业和信息化部")).toBeVisible();
  await expect(
    page.getByText(/成功来源 7 天后才可再次访问；访问失败后冷却 24/),
  ).toBeVisible();
  await expect(page.getByText(/首版不提供人工绕过/)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "检查官方市场来源" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "付费分析", exact: true }).click();
  await expect(page.getByText("¥0.0000 / ¥5.0000")).toBeVisible();
  await expect(
    page.getByText(/algorithm@0\.2\.2 · algorithm-entry-mastery-scope/),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "确认付费并发送" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "研究结果", exact: true }).click();
  await expect(
    page.getByText(/就业：资料不足，暂时无法判断/),
  ).toBeVisible();
  await page.getByRole("button", { name: "费用与历史", exact: true }).click();
  await expect(page.getByText("查看历史研究和操作记录")).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath("market-research-version-boundary.png"),
    fullPage: true,
  });
});

# Google AdSense Auto Ads 配置清单

> 站点：timerwithmusics.com · Publisher ID：`ca-pub-4861826910865457`
> 集成方式：**Auto Ads（自动广告）** · 密度策略：**均衡型**
> 代码侧已就绪（SDK 加载器 + `public/ads.txt`），以下全部为 **AdSense 后台的人工操作**，代码无法替你完成。

## 前置条件（先确认，缺一广告不渲染）

- [ ] AdSense 账户已通过 Google 审核
- [ ] 站点已在 Search Console 验证（`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` 已填入 `.env.local` 并重新构建部署）
- [ ] `https://timerwithmusics.com/ads.txt` 可访问，返回 `text/plain` 且内容为：
      `google.com, pub-4861826910865457, DIRECT, f08c47fec0942fa0`

## 必需设置

1. **开启 Auto ads**
   AdSense 后台 → Sites → timerwithmusics.com → 开启「Auto ads」。

2. **Vignette（全屏插屏广告）：强制关闭 ❌**
   计时器页面上一个全屏遮罩会盖住倒计时——对本站是自杀行为。此格式必须 OFF。

3. **Anchor ads（底部粘性横幅）：初始关闭 ❌**
   移动端底部粘性横幅可能压到计时器控件。先保护体验，跑一段时间看收益数据再评估是否开启。

4. **Ad load（广告密度）：Moderate（中等）**
   对应「均衡型」。Low 收益太弱，High 会明显伤用户体验与加载性能。

5. **Low-layout-shift 模式：开启 ✅**
   直接保护 CLS / Core Web Vitals，与本项目正在做的 SEO 冲刺一致。开启后 Google 会优先选择预留空间、不产生布局抖动的广告位。

6. **Blocking controls（屏蔽规则）：屏蔽以下页面**
   - `/privacy`
   - `/terms`
   - `/offline`
   法律页与离线页不该出现广告。

## 建议开启

7. **In-article ads（文内广告）：开启 ✅**
   本站页面多为 Card/列表结构，Google 会在有正文段落的页面（首页 "What is Timer with Music" / "How to Use" / "Why Choose"）插入文内广告；Card 密集处算法会自动自我限制，不会塞满。

8. **Matched content（相关内容推荐）：开启 ✅**
   页尾低干扰、收益表现好，适合本站底部内容区。

9. **In-feed ads（信息流广告）：关闭 ❌**
   本站无信息流布局，没有可用位置，开启无意义。

## 备注

- 现有手动广告单元（slot ID）在 Auto Ads 模式下**休眠**，不会被使用。将来想转手动或混排，随时可在代码里加 `ins` 标签接回。
- 广告仅在：账户审核通过 + 站点验证完成 + 后台开启 Auto ads 后才会渲染。
- 收益查看：AdSense 后台 → 报告。首次收款有最低限额（通常 $100），到达后需填写税务信息。

## 检查清单（配置完成后自查）

- [ ] Auto ads 已开启，站点状态正常
- [ ] Vignette OFF、Anchor OFF
- [ ] Ad load = Moderate，Low-layout-shift = ON
- [ ] /privacy、/terms、/offline 已屏蔽
- [ ] 页面上实际能看到广告（用小流量页面验证）

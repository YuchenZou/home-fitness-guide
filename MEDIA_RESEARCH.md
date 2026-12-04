# 统一人物素材的调研与技术取舍

调研日期：2026-12-04

目标是为既有 11 个低负荷动作提供风格一致、清晰、能理解动作且允许合理使用的动态示范，而不是根据动作名称把更高负荷的健身动作强行换入。

| 候选 | 核对结果 | 本次处理 |
|---|---|---|
| [SparkyFitness Exercise Library](https://github.com/CodeWithCJ/SparkyFitnessExerciseLibrary) | 库内人物风格一致，视频、动画与图片由媒体字段标记。已读取其公开合并目录 `dist/exercises.json`，Chair Sit-to-Stand、Low Glute Bridge、Wall Push-Up、Dumbbell Seated Curl、Bodyweight Standing Calf Raise、Seated Long Arc Quad、Dumbbell Floor Press、Supine Abdominal Bracing、Single-Leg Balance Stand 等匹配条目的媒体字段未提供可用视频或动图路径；部分动作只有不完全匹配版本。 | 不把空白媒体或高难度变式当作可用示范。 |
| [Gym visual / exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset) | 大量统一人物 GIF，但仓库注明动作视频和图像不在通用 MIT 媒体授权之内，重用需要遵守媒体权利方的许可条件。 | 未复制或重发。 |
| [RepDB](https://github.com/RepDB/exercise-dataset) | 免费版本主要为静态插画；循环动画另有付费授权。 | 不采购、不嵌入付费预览。 |
| [Kimorel](https://github.com/alcazardaas/kimorel) | 统一开源 3D 人体动画方向，公开项目阶段只有少量动作预览，尚不覆盖本方案，也不声称临床验证。 | 不用其它动作代替。 |
| [Full Depth](https://www.trainfulldepth.com/library) | 提供多种健身 3D 示范，但偏普通力量健身，未确认完整覆盖本计划的扶椅、徒手及静态低负荷变式。 | 未采用不匹配素材。 |
| [myHEP](https://myhep.io/exercise-library/) | 康复动作较丰富，核对的臀桥、坐姿伸膝和腹部收紧页面提供起止图片为主；未覆盖中立握地板卧推等全部动作的统一动态素材。 | 未将静态照片冒充视频。 |
| [Rehab My Patient 索引](https://github.com/wwenj/ExerciseLibrary-Skill) | 汇总康复动作公开 YouTube 视频链接，而非开放本地视频库。 | 保留既有更直接的原版视频入口，不新增额外 YouTube 依赖。 |
| [CrossFitOS](https://crossfitos.com/developers) | 有统一 3D 媒体和 CC BY-SA 授权，但嵌入要通过 API 签名链接与账户密钥，不能直接复制官网媒体链接。 | 未接入付费或密钥依赖。 |

调研未确认能同时满足“11 个动作全部精确匹配、统一风格、允许无额外账户直接使用”的外部库。最终采用两层演示：本地原创、连续插值的完整人物动画（统一服装、身体轮廓、器械和场景）；以及原版视频（9 条 Physitrack、1 条 Spinal Interventions、1 个中立握姿地板卧推原发布播放器，详见 MEDIA_SOURCES.md）。本地动画不声称临床验证，原始康复参考与原来训练警示均保留。

## 真人演示轻量化更新

进一步核对公开 MP4 的时长、文件大小与多个时间点的画面，将椅子坐站及臀桥替换为与核心收紧同一场景的 Spinal Interventions 较短版本，并替换原来约 11.37 MB 的提踵视频。现有主要视频为 7 条 Physitrack、3 条 Spinal Interventions 与 1 个 Vimeo 官方播放器。所有直接 MP4 均在播放层设置有效动作区间，保留原始来源；其余真人素材的背景与人物未强行改变。仅在选中真人模式请求当前视频；语音由本地指导稿和浏览器普通话语音功能实现。

## 卧推素材与语音更新

核对了公开示范库 Fitbe、ExerciseLibrary、FITsociety、Fitwill 和 Joy2Move。最终选择 Fitbe 的 Dumbbell Hammer Press (Floor)，直接 720p MP4，核实 19.36 秒和 2.77 MB，并核对中立握双臂同步动作。Fitbe 另一条屈膝真人素材为交替单臂动作，因此未用来替代本计划的双臂同步动作。新视频直腿版本的下肢姿态差异已在页面明示，练习仍按屈膝版本。11 个主要动作现均为直接 MP4，取消 Vimeo/YouTube 嵌入依赖。播放时用单次寻址与画面保留缓解循环闪烁；文字和语音专注动作要点，安全提示保留于总览。自然中文口播采用讯飞 UTS 离线生成 MP3 的方案。

## 女性全身卧推重新筛选

主视频更换为 Physitrack Dumbbell floor press（9f917fc3-cdb5-4a6b-9ed2-6e62b4271415），经抽帧核对为女性屈膝双臂同步全身侧面示范。720p、12.48 秒、1.64 MB，选取 0.20–8.80 秒的两次完整推举。另提供 Resisted narrow-grip chest press（ee0ae2c4-5ba9-4b55-b079-e9398ca68bc4）女性斜侧全身镜头，能同时观察双臂、腿部；该版本的示范在顶端旋腕，页面明确本手册保持掌心相对。两个来源都核实直接 MP4 状态 200 和字节范围请求。原男性直腿视频移除，其余动作及已生成的 11 段讯飞配音保持不变。

## 固定单一视频与扶椅平衡更新

移除全部备用视频及切换功能，保留其余十个动作原默认视频。扶椅单腿站立改用 RunRehab 官方示范（21.46 秒，720 × 720，672,057 字节），检查 4.4–8.8 秒密集帧，选取 4.80–7.45 秒扶椅抬脚阶段，排除松手挑战。新示范为男性教练侧面全身，视频在片段内由双手改为单手支撑；本计划文字、口播仍要求双手扶稳椅背。未找到已经核实可直接播放、始终双手扶椅且全身可见的女性版本。来源、声音和记录保留；视频不可用时回退本地人体动画。

## 女性平衡示范复选与完整循环

重新筛选多家康复机构、医院和动作库，排除男性、无支撑、闭眼、只有静态姿势、镜头遮挡脚部或来源不可稳定访问的候选。西班牙 Albacete 医疗机构的女性扶撑版本含完整起落，但源站直接请求存在证书校验问题，且同步机位存在头部出画，未集成。最后将男性 RunRehab 短片替换为此前 Physitrack 女性素材（77817be7-5fcb-4212-96d7-264b7e1a4d2c），以重新核查的 15.20–26.50 秒全身正面镜头完整循环一次动作。原片 31.55 秒、1280 × 720。明确说明示范为台面单手辅助，练习仍双手扶稳椅背。其余十条默认视频、配音和训练记录逻辑不改。

## 精简 A/B 训练与两条新动作（2026-12-04）

A/B 各 5 个主要动作，坐站和划船共用，墙推/卧推交替；热身和备选集中在折叠区。扶椅站姿腿弯举选 Physitrack Active knee flexion in standing with support（6ebbac11-80b9-4875-8f33-9ebf1b0e6361），女性全身扶椅连续镜头，19.20 秒、2,562,874 字节，播放 1.10–11.95 秒的两次完整弯举。仰卧脚跟滑动比较了 Heel slide in supine 与 Supine heel slides - movement control，最终选后者（dd7b9bef-40cc-45ee-a7a7-0b6552605a41），女性斜侧连续镜头，57.408 秒、1,812,434 字节，约 12.40–23.50 秒完整滑出、保持、还原；原片示范单侧，动画自动左右交替，文字/配音要求换侧。两条均核实为 1280 × 720、HTTP 200 和 Accept-Ranges: bytes。新增两条讯飞自然配音已生成；原静态核心收紧作为脚跟滑动准备步骤，不再单独显示或播放，旧本地训练记录未删除。

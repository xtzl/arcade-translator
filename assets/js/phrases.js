/* ===========================================================
   客服话术模板 / Bilingual Message Templates
   每条都是可直接发出的完整表达，把 [方括号] 里的内容替换即可
   =========================================================== */

window.PHRASES = [
  {
    id: 'quote',
    title: '客户询价 · 首次报价',
    scene: '商务',
    tags: ['报价', '询价', 'quotation'],
    zh: `您好 [客户名]，

感谢您对 [产品名称] 的关注。

根据您提供的场地信息，我们推荐以下配置：
· 型号：[型号]，数量 [数量] 台
· 单价：USD [单价] / 台，FOB [港口]
· 交期：收到订金后 [天数] 天
· 保修：整机一年，易损件除外

报价含操作手册与远程安装指导。如您需要含运费的门到门报价，请告知目的港，我们 24 小时内更新。
随信附上详细规格书与场地布置图，供您参考。

期待与您合作。`,
    en: `Dear [Client Name],

Thank you for your interest in the [Product Name].

Based on the venue details you shared, we recommend the following configuration:
· Model: [Model], Quantity: [Qty] units
· Unit price: USD [Price] / unit, FOB [Port]
· Lead time: [X] days after deposit
· Warranty: one year on the complete unit, excluding wear parts

The quotation covers the operation manual and remote installation guidance. If you need a door-to-door quote including freight, please confirm the destination port and we will update it within 24 hours.
Please find the detailed specification sheet and floor layout attached for your reference.

We look forward to working with you.`
  },
  {
    id: 'delay',
    title: '交期延迟 · 致歉说明',
    scene: '商务',
    tags: ['交期', '延迟', 'delay', 'lead time'],
    zh: `您好 [客户名]，

很抱歉通知您，订单 [订单号] 的发货时间需要推迟 [天数] 天，新的预计出货日为 [日期]。

原因是 [核心部件供应延迟 / 质检未通过 / 海运舱位紧张]，我们已安排 [具体措施]，确保不再发生第二次延误。

为减少对您开业计划的影响，我们先安排 [已完成的机台数量] 台于 [日期] 空运发出，其余部分随下一班船期出运。由此产生的额外空运费用由我方承担。

给您带来的不便，我们深表歉意。`,
    en: `Dear [Client Name],

I am sorry to inform you that the shipment of order [Order No.] will be delayed by [X] days. The new estimated shipping date is [Date].

The delay was caused by [a supply delay on a key component / a failed quality inspection / limited vessel space]. We have arranged [specific action] to make sure this does not happen again.

To minimize the impact on your opening schedule, we will air-freight [number] units on [Date] and ship the balance with the next sailing. The additional air freight cost will be covered by us.

Please accept our sincere apologies for the inconvenience caused.`
  },
  {
    id: 'install',
    title: '安装调试 · 排期确认',
    scene: '售后',
    tags: ['安装', '调试', 'installation', 'commissioning'],
    zh: `您好 [客户名]，

设备已于 [日期] 抵达 [港口/仓库]，我们已开始安排安装调试。

安装计划如下：
· 进场日期：[日期]
· 安装周期：[天数] 天（含通电测试与联机调试）
· 现场人员：[人数] 名工程师
· 需要您配合：提供 [语言] 翻译人员 1 名、叉车与升降平台、场地通电

请确认现场是否具备 220V/50Hz 或 110V/60Hz 电源，以及地面承重是否满足 [数值] kg/㎡。确认后我们即锁定行程。

安装完成后我们会进行 48 小时试运行，并对您的运营团队做操作与日常维护培训。`,
    en: `Dear [Client Name],

The equipment arrived at [Port / Warehouse] on [Date], and we have started scheduling the installation and commissioning.

The installation plan is as follows:
· Site access date: [Date]
· Duration: [X] days, including power-on testing and linked-game commissioning
· On-site team: [number] engineers
· Support needed from you: one [language] interpreter, a forklift and scissor lift, and power supply on site

Please confirm whether the site has 220V/50Hz or 110V/60Hz power, and whether the floor load capacity meets [value] kg/sqm. Once confirmed, we will lock in the travel schedule.

After installation we will run a 48-hour trial operation and train your operations team on daily operation and maintenance.`
  },
  {
    id: 'fault',
    title: '设备故障 · 远程排查',
    scene: '售后',
    tags: ['故障', '排查', 'troubleshooting'],
    zh: `您好 [客户名]，

收到您反馈的 [机台名称] 故障，我们已记录为工单 [工单号]。

为快速定位问题，请协助提供以下信息：
1. 屏幕显示的故障代码（请拍照）
2. 故障发生时的具体现象（无显示 / 卡票 / 不出币 / 摇杆无响应）
3. 是否单台发生，还是同型号多台同时出现
4. 设备已连续运行时长与近期是否搬动过

初步判断可能是 [电源模块 / 出票传感器 / 主板通讯] 问题。请先按以下步骤排查：
① 断电 30 秒后重新上电，观察是否恢复
② 检查 [部件] 接线是否松动
③ 清洁 [传感器] 表面灰尘

如仍未恢复，我们将在 24 小时内寄出备件，并安排视频指导更换。`,
    en: `Dear [Client Name],

We have received your report on the [machine name] fault and logged it as service ticket [Ticket No.].

To locate the issue quickly, please help us with the following:
1. A photo of the error code shown on screen
2. The exact symptom (no display / ticket jam / no coin payout / joystick not responding)
3. Whether it is a single unit or several units of the same model
4. How long the machine has been running and whether it was moved recently

Our initial assessment points to [the power module / the ticket sensor / mainboard communication]. Please try these steps first:
① Power off for 30 seconds and restart to see whether it recovers
② Check whether the [component] connector is loose
③ Clean dust off the [sensor] surface

If the fault persists, we will ship the spare part within 24 hours and guide the replacement over video call.`
  },
  {
    id: 'spare',
    title: '备件寄送 · 物流告知',
    scene: '售后',
    tags: ['备件', 'spare parts', '物流'],
    zh: `您好 [客户名]，

关于工单 [工单号] 的备件，我们已安排寄出。

· 备件名称：[名称] × [数量]
· 快递单号：[单号]，可在此查询：[链接]
· 预计到达：[日期]
· 费用：保修期内免费，运费由我方承担

包裹内附更换示意图。收到后请先核对型号，再断电更换。更换完成请拍一段 [时长] 秒的运行视频发给我们确认。

提醒：拆下的旧件请保留 [天数] 天，以便我们做失效分析。`,
    en: `Dear [Client Name],

Regarding the spare parts for service ticket [Ticket No.], the shipment has been arranged.

· Part: [Name] × [Qty]
· Tracking number: [Number], track here: [Link]
· Estimated arrival: [Date]
· Cost: free of charge under warranty, freight covered by us

An illustrated replacement guide is included in the parcel. On arrival, please verify the part number first, then replace it with the power switched off. Once done, please send us a [X]-second video of the machine running so we can confirm.

Note: please keep the removed part for [X] days so we can carry out a failure analysis.`
  },
  {
    id: 'complaint',
    title: '客户投诉 · 安抚与方案',
    scene: '售后',
    tags: ['投诉', 'complaint', '安抚'],
    zh: `您好 [客户名]，

非常抱歉 [机台名称] 的故障影响了您周末的营业，我完全理解这对您客流和口碑的影响。

我们的处理方案：
1. 今天内安排工程师远程接入，优先恢复 [数量] 台主力机台
2. 无法现场修复的部件，明天用国际快递发出，运费我方承担
3. 本次停机期间的损失，我们将在下一笔订单中以 [形式] 补偿

为避免再次发生，我们已把该型号的 [部件] 纳入季度巡检清单，并为您预留一套常备备件。

您方便的话，我今晚 [时间] 给您电话，同步进展。`,
    en: `Dear [Client Name],

I am truly sorry that the fault on [machine name] affected your weekend trading. I fully understand the impact on your footfall and reputation.

Here is our action plan:
1. A remote session with our engineer today, prioritizing the recovery of [number] key machines
2. Parts that cannot be fixed on site will be shipped by international courier tomorrow, freight paid by us
3. For the loss during the downtime, we will compensate you in [form] on your next order

To prevent a repeat, we have added the [component] of this model to our quarterly inspection checklist and will reserve a set of spare parts for you.

If convenient, I will call you at [time] today to update you on progress.`
  },
  {
    id: 'expo',
    title: '展会邀约',
    scene: '商务',
    tags: ['展会', 'expo', 'trade show'],
    zh: `您好 [客户名]，

我们将在 [展会名称] 参展，展位号 [展位号]，时间 [日期]，地点 [城市/展馆]。

本次将首次展出：
· [新产品 1]：适合 [场地类型]，[核心卖点]
· [新产品 2]：占地仅 [面积] ㎡，回本周期约 [月数] 个月

如您计划到场，我可以为您预留 [时段] 的专属演示时间，并安排技术负责人当面沟通您的场地规划。凭此邮件到展位可领取 [礼品/资料]。

如无法到场，我们也可安排线上直播演示。`,
    en: `Dear [Client Name],

We will be exhibiting at [Exhibition Name], booth [Booth No.], from [Date] at [Venue, City].

We will be launching:
· [Product 1]: ideal for [venue type], [key selling point]
· [Product 2]: only [area] sqm footprint, with a payback period of around [X] months

If you plan to attend, I can reserve a dedicated demo slot at [time] and arrange for our technical lead to review your layout plan in person. Please show this email at our booth to collect [gift / catalogue].

If you cannot make it, we are happy to arrange an online live demo instead.`
  },
  {
    id: 'payment',
    title: '付款提醒 · 尾款催收',
    scene: '商务',
    tags: ['付款', 'payment', '尾款'],
    zh: `您好 [客户名]，

关于订单 [订单号]，目前订金 USD [金额] 已到账，尾款 USD [金额] 尚待支付。

按合同约定，尾款应在出货前 [天数] 天支付。目前生产已完成，货物在 [仓库] 待发，船期为 [日期]。

请您安排付款至以下账户：
· 收款人：[公司名]
· 开户行：[银行]
· 账号：[账号]
· SWIFT：[代码]

汇款后请把水单发我，我们将在 1 个工作日内确认并安排出运。如付款时间需要调整，请告知，我们可以一起看是否有其他安排方式。`,
    en: `Dear [Client Name],

Regarding order [Order No.], we have received the deposit of USD [amount]; the balance of USD [amount] is still outstanding.

Under the contract, the balance is due [X] days before shipment. Production is now complete and the goods are ready at [warehouse], with a sailing date of [Date].

Please arrange payment to the following account:
· Beneficiary: [Company]
· Bank: [Bank name]
· Account No.: [Number]
· SWIFT: [Code]

Kindly send us the bank slip once the transfer is made, and we will confirm and book the shipment within one working day. If the timing is difficult, please let me know and we can look at alternatives together.`
  },
  {
    id: 'shipping',
    title: '出货通知 · 单据清单',
    scene: '物流',
    tags: ['出货', 'shipping', '单据'],
    zh: `您好 [客户名]，

订单 [订单号] 已于 [日期] 完成装柜并离港。

· 船名/航次：[船名] / [航次]
· 提单号：[B/L No.]
· 集装箱号：[箱号]，[20GP / 40HQ]
· 预计到港：[日期]，目的港 [港口]

随附单据：
1. 商业发票
2. 装箱单
3. 提单副本
4. 原产地证
5. CE 证书与测试报告

请提前与您的清关代理确认 HS 编码 [编码] 与当地进口要求。如需正本提单，请确认后我们安排寄出。`,
    en: `Dear [Client Name],

Order [Order No.] was loaded and sailed on [Date].

· Vessel / Voyage: [Vessel] / [Voyage]
· B/L No.: [Number]
· Container No.: [Number], [20GP / 40HQ]
· ETA: [Date] at [Destination Port]

Documents attached:
1. Commercial invoice
2. Packing list
3. Copy of B/L
4. Certificate of origin
5. CE certificate and test report

Please confirm HS code [code] and local import requirements with your customs broker in advance. If you need the original B/L, let us know and we will arrange courier delivery.`
  },
  {
    id: 'intro',
    title: '首次接触 · 公司介绍',
    scene: '商务',
    tags: ['开发', '介绍', 'introduction'],
    zh: `您好 [客户名]，

我是 [公司名] 的 [姓名]，负责 [区域] 市场的家庭娱乐中心（FEC）项目。

我们专注电玩城设备与整体方案 [年数] 年，主要产品包括模拟机、彩票机、儿童游乐设备，以及闸机与票务打印系统。目前已服务 [国家数量] 个国家的 [客户数量] 家场地，其中 [案例国家] 的 [案例名称] 是我们的标杆项目。

针对 [客户所在城市/国家] 市场，我们观察到 [一句话洞察，如：家庭客群周末停留时间长，兑奖类机台回本快]。

如果方便，我想用 15 分钟电话了解您目前的场地规划，再给您一份针对性的配置建议与投资测算。

期待您的回复。`,
    en: `Dear [Client Name],

I am [Name] from [Company], responsible for family entertainment center (FEC) projects in the [region] market.

We have specialized in arcade equipment and turnkey solutions for [X] years. Our range covers simulator machines, redemption equipment, children's play equipment, and access gates with ticketing and printing systems. We currently serve [number] venues across [number] countries, and [project name] in [country] is one of our reference projects.

For the [city / country] market, we have observed that [one-line insight, e.g. families stay longer at weekends and redemption machines pay back fastest].

If convenient, I would like 15 minutes on a call to understand your current layout plan, and then send you a tailored configuration proposal with an investment estimate.

I look forward to hearing from you.`
  },
  {
    id: 'price_negotiation',
    title: '客户压价 · 价格回应',
    scene: '商务',
    tags: ['议价', 'discount', '价格'],
    zh: `您好 [客户名]，

感谢您的坦诚。我理解您需要在预算内完成配置。

在这个价格区间，我们无法做到和您提到的低价方案一致，差异主要在：
· 主板与电源采用 [品牌]，故障率低于行业平均
· 出票模块为工业级，卡票率低于 [数值]
· 提供 [年数] 年备件供应承诺与远程支持

在不降低配置的前提下，我们可以：
1. 调整配置：将 [部件] 换成标准版，总价可降 [百分比]
2. 增加数量：单笔满 [数量] 台，单价下调 [百分比]
3. 分批交付：先上主力机台，二期再补齐

您更倾向哪种方式？我按您的选择重做一份报价。`,
    en: `Dear [Client Name],

Thank you for being straightforward. I understand you need to complete the setup within budget.

At this price level we cannot match the lower option you mentioned. The difference lies mainly in:
· [Brand] mainboard and power supply, with a failure rate below the industry average
· An industrial-grade ticket dispenser with a jam rate below [value]
· A [X]-year spare parts supply commitment plus remote support

Without downgrading the specification, we can offer:
1. A configuration change: swapping [component] for the standard version, reducing the total by [X]%
2. A volume discount: [X]% off the unit price for orders of [qty] units or more
3. Phased delivery: key machines first, the rest in phase two

Which option suits you best? I will rework the quotation accordingly.`
  }
];

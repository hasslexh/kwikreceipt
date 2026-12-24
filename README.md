# KwikReceipt (MVP v1.0)

面向非洲及全球新兴市场中小微商户的 **极速发票、收据与欠款催收工具**（离线优先、免登录、一键发 WhatsApp）。

## 已完成功能（第一版）
- **账单总览 & 催收看板**：自动汇总已收款、待收/欠款金额与逾期数量，支持搜索与状态筛选。
- **新建 / 编辑发票与收据**：支持 `Invoice` / `Receipt` 一键切换、自动单号、非洲及全球 13 种常用币种（`NGN`、`KES`、`GHS`、`ZAR`、`USD`、`GBP`、`EUR`、`CNY` 等）、多条商品明细、折扣与税率自动计算。
- **高颜值单据预览与分享**：
  - 一键 **发送到 WhatsApp**（自动生成对应已付/待付/逾期专业英文/中文催款文案）
  - 一键 **保存高清 PNG 图片**（在 WhatsApp 里直接发图最直观）
  - 一键 **导出 A4 PDF**
  - 一键 **复制催款文案** / 快捷切换「已收款 ↔ 待收款」
- **内置裂变水印 & Pro 演示开关**：免费版底部默认带 `Powered by KwikReceipt • Create free invoices & receipts`；可在「商户设置 → Pro 卡片」体验去水印演示模式。
- **离线存储与备份**：数据存在本地设备 `localStorage`，支持 JSON 导入/导出备份；顶部支持 **EN / 中文** 一键切换。

## 本地预览
```bash
npm run dev
```
浏览器打开 `http://localhost:5173`（建议按 F12 切换到手机视图体验最佳）。

## 生产构建
```bash
npm run build
```

## 下一步：打包成 Android `.aab` 上架 Google Play
1. 安装 Capacitor：
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/android
   npx cap add android
   npx cap sync
   ```
2. 用 **Android Studio** 打开生成的 `android/` 目录 → `Build → Generate Signed Bundle / APK` 生成 `.aab` 上传至 Google Play Console 封闭测试轨道（12 人 × 14 天）。

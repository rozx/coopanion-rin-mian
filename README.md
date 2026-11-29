# 凛与咩咩 · Coopanion 桌宠形象包

凛是住在森林古宅里的二小姐。她会穿着宽松的黄色开衫，抱着白绵羊玩偶咩咩跑过来迎接你。困了，就把脸埋进咩咩的羊毛里睡觉。形象包附带九张透明姿势图和一份可选的中文聊天人设。

![凛在 Coopanion 中待机、走跑、跳跃和迎接主人的动画](Rin-1.2.1-preview.gif)

## 安装

1. 在[最新发布页](https://github.com/rozx/coopanion-rin-mian/releases/latest)的 **Assets** 中下载 `Rin-Coopanion-版本号.zip`。
2. 打开 Coopanion 的「设置 → 装扮」，点击形象一行的「导入」，选中下载的 ZIP。
3. 确认导入后选择「凛与咩咩」。升级时，在替换提示中确认即可。

形象包使用 Coopanion 形象 API 2，已在 macOS 的 Coopanion 0.2.25 渲染器中验证。1.2.1 恢复了 1.0 的手绘走跑和跳跃动作。使用 WebGL 时，待机状态下的凛会跟随鼠标转头，发梢随动作轻晃。

## 聊天人设

要让凛用设定中的口吻说话，可以把包里的 [Rin-persona.md](rin-mian/Rin-persona.md) 添加到「设置 → 系统提示词」的 `CONSTITUTION` 段，保存并点击「立即应用」。默认人设用「主人」称呼 Rozx，使用时可以自行调整。

## 修改形象包

[rin-mian](rin-mian) 是可直接导入的源目录。`figure.json` 声明版本和动作词，`figure.js` 负责姿势切换与互动，`puppet.js` 驱动待机表情。九张透明姿势图位于 `poses/`。美术源文件包括[完整姿势图](Rin-poses.png)和[绘图提示词](Rin-poses.prompt.txt)。

改好后，在仓库根目录运行以下命令即可得到与 Release 相同结构的整包。发布新版本时同步更新 `figure.json` 和 ZIP 文件名。

```sh
(cd rin-mian && zip -X -r ../Rin-Coopanion-1.2.1.zip figure.json figure.js puppet.js Rin-persona.md poses/*.png)
```

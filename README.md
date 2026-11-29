<p align="center">
  <img src="docs/preview/rin-and-mian.png" width="100%" alt="凛与咩咩（Rin &amp; Mian）· Coopanion 桌宠形象包">
</p>

# 凛与咩咩 · Coopanion 桌宠形象包

凛是森林古宅里的二小姐。她最喜欢在回廊上晒太阳，也喜欢抱着白绵羊玩偶咩咩，小跑着来迎接你。平时咩咩是她的玩伴，撒娇时给她磨牙，困了还得借她当枕头。

**[下载 v1.2.1 完整形象包（ZIP，1.80 MiB）](https://github.com/rozx/coopanion-rin-mian/releases/download/v1.2.1/Rin-Coopanion-1.2.1.zip)** · [最新发布](https://github.com/rozx/coopanion-rin-mian/releases/latest) · [获取 Coopanion](https://github.com/Pal-AI-Lab/Coopanion)

[动画预览](#动画预览) · [安装](#安装) · [和凛互动](#和凛互动) · [聊天人设](#聊天人设) · [修改形象包](#修改形象包)

## 动画预览

<p align="center">
  <img src="Rin-1.2.1-preview.gif" width="492" alt="凛先站在原地张望，接着抱着咩咩走路、跑步、原地小跳，最后向前跳起迎接主人">
</p>

这段约 8 秒的动图录自 Coopanion 0.2.25 的形象渲染器，按原速播放。v1.2.1 用回了 1.0 的整身走跑和跳跃姿势。支持 WebGL 时，把鼠标移到凛旁边，还能看到她的视线和头部跟过来，金色发梢随后轻轻晃动。

| 迎接主人 | 咬咩咩 | 枕着咩咩睡觉 |
| :---: | :---: | :---: |
| <img src="docs/preview/welcome.gif" width="220" alt="凛搂紧咩咩，连蹦两下"> | <img src="docs/preview/chew-mian.gif" width="220" alt="凛眯起眼睛，捧着小羊轻轻咬羊毛"> | <img src="docs/preview/sleep.gif" width="220" alt="凛蜷起双腿侧卧，把脸埋在咩咩身上"> |

## 安装

1. 下载上方的 **Rin-Coopanion-1.2.1.zip**。
2. 打开 Coopanion 的 **设置 → 装扮**，把 ZIP 拖进页面，或在「形象」一行点击 **导入** 并选择 ZIP。
3. 确认导入后，在「形象」一行选中 **凛与咩咩**。

从旧版升级时，导入新 ZIP 并确认替换即可。形象包 ID 为 `rin-mian`，使用 Figure API 2，已在 macOS 的 Coopanion 0.2.25 渲染器中验证。

## 和凛互动

可以试着对她说「凛，我回来啦，跳两下给我看看」，或是「抱好咩咩，该睡觉了」。Coopanion 会从动作词表里选择动作。也可以把鼠标放在醒着的凛的腹部来回轻抚。触发抚摸后，她会抱着小羊躺下，眯着眼睛发出呼噜声。

<details>
<summary>查看全部 22 个动作词（9 个表情、13 个动作）</summary>

| 类型 | 中文名称与动作 ID |
| --- | --- |
| 表情 | 平静 `neutral`、开心 `happy`、贴贴 `love`、害羞 `shy`、寂寞 `sad`、期待 `excited`、眨一只眼 `wink`、惊讶 `surprised`、犯困 `sleepy` |
| 移动 | 散步 `walk`、跑过来 `run`、小跳 `hop`、跳起来 `jump`、转圈 `spin` |
| 姿势和手势 | 站起来 `stand`、坐下 `sit`、睡觉 `sleep`、点头 `nod`、摇头 `shake` |
| 凛的专属互动 | 迎接主人 `welcome`、咬咩咩 `chew-mian`、挠肚子 `belly-rub` |

坐下和睡觉是可持续的姿势。想让她重新活动，可以叫她「站起来」。

</details>

## 聊天人设

形象包附带一份可选的中文人设。凛有严厉的姐姐月华、爱抢游戏机的妹妹麻理，自己像只黏人的金毛幼犬。她一开口就叫「主人」，一高兴，连快滑到指尖的黄色袖口都顾不上。

> (把咩咩搂紧，小跳两下，黄色袖口都滑到了指尖) 主人回来啦！嘿嘿，刚才咩咩听我念了三遍你的名字。

想让她这样说话，可以把人设文本添加到 Coopanion **设置 → 系统提示词** 的 `CONSTITUTION` 段，保存后点 **立即应用**。默认人设将 Rozx 作为主人的名字，可以在粘贴时改成自己的名字。[打开中文人设](rin-mian/Rin-persona.md)

## 修改形象包

[rin-mian](rin-mian) 是可直接导入的形象包目录。改好后，可以把这个文件夹拖到「装扮」页预览效果。

| 文件 | 适合在这里修改的内容 |
| --- | --- |
| [figure.json](rin-mian/figure.json) | 包 ID、版本、角色介绍、动作词和缩略图 |
| [figure.js](rin-mian/figure.js) | 走跑与跳跃的姿势选择、动作节奏、抚摸响应 |
| [puppet.js](rin-mian/puppet.js) | WebGL 下的视线、眼口、发梢和抱玩偶的细微动作 |
| [poses/](rin-mian/poses/) | 站立、眨眼、说话、两张步行帧、迎接、坐下、睡觉和咬咩咩的九张透明 PNG |

在仓库根目录运行以下命令即可打包，生成的 ZIP 根目录直接包含 `figure.json`。发布新版本时同步更新清单版本和 ZIP 文件名。

```sh
(cd rin-mian && zip -X -r ../Rin-Coopanion-1.2.1.zip figure.json figure.js puppet.js Rin-persona.md poses/*.png)
```

## 素材与致谢

- Rozx 提供角色设定和视觉参考，桌宠姿势图由 ImageGen 绘制。[九姿势原图](Rin-poses.png) · [绘图提示词](Rin-poses.prompt.txt)
- 桌面移动、跳跃和触摸事件使用 Coopanion 的形象包接口。[Coopanion 项目](https://github.com/Pal-AI-Lab/Coopanion) · [官方形象包制作指南](https://coo.palailab.org/guide/make-figure/)

// 运行 npm run pdf 即可导出
export default {
  // 最终 PDF 的文件名。
  output: "dist/如果光有声音-作品集.pdf",

  // 网页按桌面端作品集宽度渲染。修改 width 会影响响应式排版。
  viewport: {
    width: 1440,
    height: 900,
  },

  // Windows 默认使用已安装的 Edge，找不到时自动尝试 Playwright Chromium。
  browserChannel: "msedge",

  // PDF 内部的相对网页链接将替换成线上地址。
  publicBaseUrl: "https://zr-zhou0o0.github.io/light/",

  // 默认隐藏网页导航，保留正文、背景和页内装饰。
  hideNavigation: true,

  // 页面顺序就是最终 PDF 顺序。
  //
  // height: "auto"   自动使用网页实际高度，一整个网页对应一张 PDF 页。
  // height: 1800     强制使用 1800px 高度。
  // selector: "#id"  只把指定区块导出为一张 PDF 页。
  //
  // 同一网页可重复添加，通过不同 selector 自定义分页。例如：
  // { name: "首页封面", source: "index.html", selector: ".hero" },
  // { name: "项目简介", source: "index.html", selector: "#story" },
  pages: [
    { name: "项目主页", source: "index.html", height: "1440" },
    { name: "第一关 Sky", source: "sky.html", height: "auto" },
    { name: "第二关 Forest", source: "forest.html", height: "auto" },
    { name: "第三关 Dream", source: "dream.html", height: "auto" },
    { name: "演示视频", source: "video.html", height: "auto" },
  ],
};

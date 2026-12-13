(() => {
  "use strict";
  const english = document.documentElement.lang === "en";
  const t = (zh, en) => english ? en : zh;
  const data = {
    features: [ {
      id: "class",
      title: "班級與角色成長",
      caption: "全班角色、等級、金幣與課堂加分。"
    }, {
      id: "boss",
      title: "全班 BOSS 挑戰",
      caption: "虛空魔王戰鬥：查看生命值、弱點與班級護盾，點選學生參與攻擊。"
    }, {
      id: "quiet",
      title: "靜音看世界",
      caption: "全班保持安靜，讓秘境漸漸綻放，精靈與動物逐步現身。"
    }, {
      id: "gacha",
      title: "寵物扭蛋",
      caption: "轉動扭蛋機，迎接十連抽與新寵物，收集不同星級的伙伴。"
    }, {
      id: "claw",
      title: "夾娃娃機",
      caption: "選擇學生、開始移動，再抓準時機落爪，夾取機台內的獎品。"
    }, {
      id: "pusher",
      title: "推金幣機",
      caption: "投下金幣，推動台面的金幣與獎品，為學生帶來課堂獎勵。"
    }, {
      id: "world",
      title: "世界地圖",
      caption: "從迷霧森林到魔王城，全班沿著不同地區累積共同冒險進度。"
    }, {
      id: "badge",
      title: "成長徽章",
      caption: "查看角色成長徽章。"
    }, {
      id: "camp",
      title: "營火結算",
      caption: "回顧班級當日行進、里程碑與事件。"
    }, {
      id: "hall",
      title: "教室大廳",
      caption: "課前、課中與課後獎勵入口集中在教室大廳。"
    }, {
      id: "seat",
      title: "座位表",
      caption: "按座位查看學生，安排班級座位。"
    }, {
      id: "chess",
      title: "棋盤抽人",
      caption: "以棋盤抽選學生，讓全班一起期待下一次輪到誰。"
    }, {
      id: "board",
      title: "課堂黑板",
      caption: "課堂書寫與黑板工具。"
    }, {
      id: "memo",
      title: "老師備忘",
      caption: "把作業追收、通告、學生活動與課堂待辦記下，按日期提醒。"
    } ],
    teacher_tools: [ {
      id: "students",
      title: "學生名單與班級起步",
      caption: "登入後貼上學生名單，或用編號建立班級。"
    }, {
      id: "award",
      title: "多選與全班派分",
      caption: "選好獎勵，再點學生；亦可多選、全班派分及撤銷。"
    }, {
      id: "rewards",
      title: "獎勵項目與分數",
      caption: "按課堂需要選擇獎勵項目，清楚看到每項分數。"
    }, {
      id: "classes",
      title: "多班切換與管理",
      caption: "在班級選單切換或安排不同班級。"
    }, {
      id: "settings",
      title: "班級設定與顯示",
      caption: "在設定中調整聲音、顯示及班級使用選項。"
    }, {
      id: "quiet",
      title: "靜音看世界",
      caption: "全班保持安靜，讓秘境漸漸綻放，精靈與動物逐步現身。"
    }, {
      id: "memo",
      title: "老師備忘",
      caption: "把作業追收、通告、學生活動與課堂待辦記下，按日期提醒。"
    } ]
  };
  const translations = {
    class: ["Class heroes", "See each student’s hero, level, coins and points."],
    boss: ["Boss battles", "Face the boss as a class. Check its health and weaknesses, then tap a student to join the battle."],
    quiet: ["Quiet World", "As the room quiets down, a landscape unfolds and creatures appear."],
    gacha: ["Pet capsules", "Open a capsule or draw ten at once to discover new pets."],
    claw: ["Claw machine", "Choose a student, move the claw and time the drop to grab a prize."],
    pusher: ["Coin pusher", "Drop coins and see which prizes tumble over the edge."],
    world: ["World map", "Follow your class from the misty forest to the boss’s castle."],
    badge: ["Badges", "See the badges each hero has earned."],
    camp: ["Campfire", "Look back at the day’s journey, milestones and events."],
    hall: ["Class lobby", "Find activities for the start of class, lesson time and end-of-class rewards."],
    seat: ["Seating chart", "Arrange seats and find students by where they sit."],
    chess: ["Board game", "Take a trip around the board and see whose turn comes next."],
    board: ["Blackboard", "Write and use classroom tools on a shared screen."],
    memo: ["Teacher notes", "Set reminders for assignments, notices and class activities."],
    students: ["Class lists", "After signing in, paste a class list or create one with student numbers."],
    award: ["Giving points", "Choose a reward and give it to one student, a group or the whole class. Undo an award if needed."],
    rewards: ["Rewards and points", "Choose the actions to reward and how many points each is worth."],
    classes: ["Class management", "Switch between classes and organise them in the class menu."],
    settings: ["Class settings", "Adjust sound, display and activity options for your class."]
  };
  for (const item of [ ...data.features, ...data.teacher_tools ]) {
    if (english) [item.title, item.caption] = translations[item.id];
    item.src = "/showcase/media/" + item.id + "-thumb.jpg";
    item.fullSrc = "/showcase/media/" + item.id + "-full.jpg";
  }
  const featureOrder = [ "class", "seat", "memo", "hall", "board", "quiet", "chess", "badge", "boss", "gacha", "claw", "pusher", "world", "camp" ];
  data.features.sort((a, b) => featureOrder.indexOf(a.id) - featureOrder.indexOf(b.id));
  const groups = {
    daily: {
      title: "日常帶班",
      intro: "先用加分、座位表與老師備忘，安排好每一課。"
    },
    focus: {
      title: "專注與參與",
      intro: "閱讀、自習或課堂互動，選一種適合當下的方式。"
    },
    reward: {
      title: "成長與獎勵",
      intro: "按班級需要，再加入角色成長、合作挑戰與獎勵。"
    }
  };
  if (english) {
    groups.daily = { title: "Daily routines", intro: "Give points, plan seating and keep reminders for each lesson." };
    groups.focus = { title: "Participation", intro: "Settle in for quiet reading or invite students to take a turn." };
    groups.reward = { title: "Rewards", intro: "Let students grow their heroes, take on a shared challenge and earn rewards." };
  }
  data.features.forEach(f => f.showcaseGroup = [ "class", "seat", "memo", "hall", "board" ].includes(f.id) ? "daily" : [ "quiet", "chess" ].includes(f.id) ? "focus" : "reward");
  const features = data.features, $ = s => document.querySelector(s), stage = $("#stage");
  let active = features[0], lastFocus = null;
  const rail = $("#feature-rail"), grid = $("#feature-grid");
  features.forEach((f, i) => {
    if (!i || f.showcaseGroup !== features[i - 1].showcaseGroup) {
      const heading = document.createElement("div");
      heading.className = "feature-group-heading";
      heading.dataset.category = f.showcaseGroup;
      heading.innerHTML = `<h3>${groups[f.showcaseGroup].title}</h3><p>${groups[f.showcaseGroup].intro}</p>`;
      grid.append(heading);
    }
    const b = document.createElement("button");
    b.className = "rail-button" + (!i ? " selected" : "");
    b.setAttribute("aria-pressed", String(!i));
    b.dataset.feature = f.id;
    // One small, high-density strip in featureOrder. Keep full screenshots for zoom.
    const offset = i / (features.length - 1) * 100;
    b.innerHTML = `<i aria-hidden="true" style="background-position: 0 ${offset}%"></i><span>${f.title}</span>`;
    b.addEventListener("click", () => select(f.id));
    rail.append(b);
    const card = document.createElement("button");
    card.className = "feature-card" + (!i ? " feature-wide" : "");
    card.dataset.category = f.showcaseGroup;
    card.innerHTML = `<div class="image-shell"><img data-src="${f.src}" alt="${f.title}${t("實際畫面", " screenshot")}" loading="lazy"></div><h3>${f.title}</h3><p>${f.caption}</p>`;
    card.addEventListener("click", () => openImage(f));
    grid.append(card);
  });
  data.teacher_tools.forEach(t => {
    const a = document.createElement("article");
    a.className = "tool";
    const btn = document.createElement("button");
    btn.className = "tool-image";
    btn.setAttribute("aria-label", english ? "Enlarge " + t.title : "放大" + t.title + "畫面");
    btn.innerHTML = `<img data-src="${t.src}" alt="${t.title}" loading="lazy"><span>${english ? "Enlarge" : "放大查看"} ⤢</span>`;
    btn.addEventListener("click", () => openImage(t));
    a.append(btn);
    const title = document.createElement("h3");
    title.textContent = t.title;
    const text = document.createElement("p");
    text.textContent = t.caption;
    a.append(title, text);
    $("#tool-grid").append(a);
  });
  // Native lazy loading can fetch megabytes of off-screen captures on first paint.
  const showImage = image => {
    image.src = image.dataset.src;
    image.removeAttribute("data-src");
  };
  const near = window.IntersectionObserver && new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      near.unobserve(entry.target);
      showImage(entry.target);
    }
  }, { rootMargin: "180px 0px" });
  document.querySelectorAll("img[data-src]").forEach(image => near ? near.observe(image) : showImage(image));
  document.querySelectorAll("[data-filter]").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("[data-filter]").forEach(x => {
      x.classList.toggle("selected", x === b);
      x.setAttribute("aria-pressed", String(x === b));
    });
    grid.querySelectorAll(".feature-card,.feature-group-heading").forEach(c => c.hidden = b.dataset.filter !== "all" && c.dataset.category !== b.dataset.filter);
  }));
  const vp = $("#image-viewport"), img = $("#dialog-image");
  let zoom = 1, panX = 0, panY = 0, fitW = 1, fitH = 1;
  const pointers = new Map;
  let gesture = null;
  function fitImage() {
    if (!img.naturalWidth) return;
    const ratio = Math.min(vp.clientWidth / img.naturalWidth, vp.clientHeight / img.naturalHeight);
    fitW = img.naturalWidth * ratio;
    fitH = img.naturalHeight * ratio;
    img.style.width = fitW + "px";
    img.style.height = fitH + "px";
    paintZoom();
  }
  function paintZoom() {
    const maxX = Math.max(0, (fitW * zoom - vp.clientWidth) / 2), maxY = Math.max(0, (fitH * zoom - vp.clientHeight) / 2);
    panX = Math.max(-maxX, Math.min(maxX, panX));
    panY = Math.max(-maxY, Math.min(maxY, panY));
    img.style.transform = `translate(-50%,-50%) translate(${panX}px,${panY}px) scale(${zoom})`;
    $("#zoom-level").textContent = Math.round(zoom * 100) + "%";
    $("#zoom-out").disabled = zoom <= 1;
    $("#zoom-in").disabled = zoom >= 5;
    vp.classList.toggle("zoomed", zoom > 1);
  }
  function setZoom(value, x = vp.clientWidth / 2, y = vp.clientHeight / 2) {
    const next = Math.max(1, Math.min(5, value)), factor = next / zoom;
    panX = (panX - (x - vp.clientWidth / 2)) * factor + (x - vp.clientWidth / 2);
    panY = (panY - (y - vp.clientHeight / 2)) * factor + (y - vp.clientHeight / 2);
    zoom = next;
    if (zoom === 1) panX = panY = 0;
    paintZoom();
  }
  function openImage(f) {
    lastFocus = document.activeElement;
    $("#image-title").textContent = f.title;
    $("#image-caption").textContent = f.caption;
    zoom = 1;
    panX = panY = 0;
    img.onload = fitImage;
    img.src = f.fullSrc;
    img.alt = f.title + t("實際畫面", " screenshot");
    $("#image-dialog").showModal();
    requestAnimationFrame(fitImage);
  }
  $("#zoom-in").addEventListener("click", () => setZoom(zoom * 1.5));
  $("#zoom-out").addEventListener("click", () => setZoom(zoom / 1.5));
  $("#zoom-reset").addEventListener("click", () => setZoom(1));
  vp.addEventListener("wheel", e => {
    e.preventDefault();
    const r = vp.getBoundingClientRect();
    setZoom(zoom * Math.exp(-e.deltaY * .002), e.clientX - r.left, e.clientY - r.top);
  }, {
    passive: false
  });
  vp.addEventListener("dblclick", e => {
    const r = vp.getBoundingClientRect();
    setZoom(zoom > 1 ? 1 : 2.5, e.clientX - r.left, e.clientY - r.top);
  });
  function beginGesture() {
    const ps = [ ...pointers.values() ];
    gesture = {
      x: panX,
      y: panY,
      zoom: zoom,
      points: ps,
      distance: ps.length > 1 ? Math.hypot(ps[1].x - ps[0].x, ps[1].y - ps[0].y) : 0
    };
  }
  vp.addEventListener("pointerdown", e => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    vp.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY
    });
    beginGesture();
    vp.classList.add("dragging");
  });
  vp.addEventListener("pointermove", e => {
    if (!pointers.has(e.pointerId) || !gesture) return;
    pointers.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY
    });
    const ps = [ ...pointers.values() ];
    if (ps.length === 1) {
      panX = gesture.x + ps[0].x - gesture.points[0].x;
      panY = gesture.y + ps[0].y - gesture.points[0].y;
      paintZoom();
    } else {
      const d = Math.hypot(ps[1].x - ps[0].x, ps[1].y - ps[0].y);
      zoom = Math.max(1, Math.min(5, gesture.zoom * d / Math.max(1, gesture.distance)));
      panX = gesture.x + (ps[0].x + ps[1].x - gesture.points[0].x - gesture.points[1].x) / 2;
      panY = gesture.y + (ps[0].y + ps[1].y - gesture.points[0].y - gesture.points[1].y) / 2;
      paintZoom();
    }
  });
  for (const name of [ "pointerup", "pointercancel", "lostpointercapture" ]) vp.addEventListener(name, e => {
    pointers.delete(e.pointerId);
    if (pointers.size) beginGesture(); else {
      gesture = null;
      vp.classList.remove("dragging");
    }
  });
  vp.addEventListener("keydown", e => {
    if (e.key === "+" || e.key === "=") setZoom(zoom * 1.5); else if (e.key === "-") setZoom(zoom / 1.5); else if (e.key === "0") setZoom(1); else if (e.key.startsWith("Arrow")) {
      panX += e.key === "ArrowLeft" ? 40 : e.key === "ArrowRight" ? -40 : 0;
      panY += e.key === "ArrowUp" ? 40 : e.key === "ArrowDown" ? -40 : 0;
      paintZoom();
    } else return;
    e.preventDefault();
  });
  new ResizeObserver(fitImage).observe(vp);
  document.querySelectorAll("[data-open-feature]").forEach(b => b.addEventListener("click", () => openImage(data.features.find(f => f.id === b.dataset.openFeature))));
  document.querySelectorAll("[data-open-tool]").forEach(b => b.addEventListener("click", () => openImage(data.teacher_tools.find(t => t.id === b.dataset.openTool))));
  $("#enlarge-active").addEventListener("click", () => openImage(active));
  document.querySelectorAll("dialog").forEach(d => {
    d.querySelector(".close").addEventListener("click", () => d.close());
    d.addEventListener("click", e => {
      if (e.target === d) {
        const r = d.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
      }
    });
    d.addEventListener("close", () => {
      d.querySelector("video")?.pause();
      lastFocus?.focus();
    });
  });
  document.querySelectorAll(".video-open").forEach(b => b.addEventListener("click", () => {
    lastFocus = b;
    const d = document.getElementById(b.getAttribute("aria-controls") || "video-dialog");
    const v = d.querySelector("video");
    if (!v.poster) v.poster = v.dataset.poster;
    const subtitles = v.querySelector("track[data-src]");
    if (subtitles) {
      subtitles.src = subtitles.dataset.src;
      subtitles.removeAttribute("data-src");
      subtitles.track.mode = "showing";
    }
    d.showModal();
    v.play().catch(error => {
      // Autoplay restrictions leave native controls available. A missing codec
      // or interrupted network still leaves the instructions and CTA usable.
      if (!d.open || ["AbortError", "NotAllowedError"].includes(error.name)) return;
      showVideoError(v);
    });
  }));
  function showVideoError(video) {
    if (video.hidden) return;
    const message = document.createElement("p");
    message.setAttribute("role", "status");
    message.textContent = t("目前無法播放影片，請參閱下方說明。", "This video is unavailable. See the steps below.");
    video.hidden = true;
    video.after(message);
  }
  document.querySelectorAll("dialog video").forEach(video => {
    video.addEventListener("error", () => showVideoError(video));
    video.querySelector("source:last-of-type").addEventListener("error", () => showVideoError(video));
  });
  let sceneSelect = null;
  const preview = $("#fallback-image"), mobileSource = $("#fallback source");
  function updatePreview() {
    const first = active === features[0];
    $("#fallback").classList.toggle("screenshot", !first);
    mobileSource.srcset = first ? "/showcase/media/stage-phone.webp" : active.src;
    preview.src = first ? "/showcase/media/stage-wide.webp" : active.src;
  }
  function select(id) {
    active = features.find(f => f.id === id) || features[0];
    $("#feature-position").textContent = features.indexOf(active) + 1 + " / " + features.length;
    $("#active-title").textContent = active.title;
    $("#active-description").textContent = active.caption;
    if (!sceneSelect) updatePreview();
    preview.alt = active.title + t("實際畫面", " screenshot");
    rail.querySelectorAll("button").forEach(b => {
      const yes = b.dataset.feature === active.id;
      b.classList.toggle("selected", yes);
      b.setAttribute("aria-pressed", String(yes));
    });
    sceneSelect?.(active);
  }
  function stepFeature(delta) {
    const i = features.indexOf(active);
    select(features[(i + delta + features.length) % features.length].id);
  }
  $("#feature-prev").addEventListener("click", () => stepFeature(-1));
  $("#feature-next").addEventListener("click", () => stepFeature(1));
  stage.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      stepFeature(e.key === "ArrowLeft" ? -1 : 1);
    }
  });
  $("#feature-position").textContent = "1 / " + features.length;
  // The resting image is a capture of this same scene. Only download WebGL on
  // intent. Keyboard navigation, zoom, video and the trial all work independently.
  const motion = $("#motion-toggle"), host = $("#scene");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let started = false;
  function fallback() {
    sceneSelect = null;
    updatePreview();
    stage.classList.remove("webgl-ready");
    $("#scene-status").textContent = t("產品畫面展示", "Product preview");
    motion.hidden = true;
  }
  function loadStage() {
    if (started) return;
    started = true;
    motion.disabled = true;
    motion.textContent = t("載入中…", "Loading…");
    const bundle = document.createElement("script");
    bundle.src = "/showcase/vendor/three-r180.min.js";
    bundle.onload = startStage;
    bundle.onerror = fallback;
    document.head.append(bundle);
  }
  motion.hidden = false;
  motion.addEventListener("click", loadStage, { once: true });
  host.addEventListener("pointermove", event => {
    if (event.pointerType === "mouse" && !reduced.matches && !navigator.connection?.saveData) loadStage();
  });
  host.addEventListener("click", loadStage, { once: true });

  function startStage() {
    try {
      setupScene();
    } catch (err) {
      fallback();
      console.warn("3D fallback:", err.message);
    }
  }
  function setupScene() {
    const T = window.THREE, renderer = new T.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "low-power",
      preserveDrawingBuffer: false
    });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    host.append(renderer.domElement);
    const scene = new T.Scene, camera = new T.PerspectiveCamera(38, 1, .1, 100), world = new T.Group;
    scene.add(world);
    camera.position.set(0, 3.7, 17.8);
    camera.lookAt(0, 2.8, 0);
    const hemi = new T.HemisphereLight(15858687, 10267051, 2.5);
    scene.add(hemi);
    const key = new T.DirectionalLight(16772546, 4.5);
    key.position.set(-7, 14, 8);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, {
      left: -12,
      right: 12,
      top: 12,
      bottom: -12,
      near: 1,
      far: 40
    });
    key.shadow.normalBias = .04;
    key.shadow.bias = -2e-4;
    key.shadow.radius = 5;
    scene.add(key);
    const fill = new T.DirectionalLight(11856127, 2);
    fill.position.set(8, 7, -3);
    scene.add(fill);
    const mat = (c, rough = .65, metal = 0) => new T.MeshStandardMaterial({
      color: c,
      roughness: rough,
      metalness: metal
    });
    const teal = mat(9884370), gold = mat(15644245, .38, .25), white = mat(16776693, .5);
    function mesh(geo, m, x = 0, y = 0, z = 0, parent = world) {
      const o = new T.Mesh(geo, m);
      o.position.set(x, y, z);
      o.castShadow = true;
      o.receiveShadow = true;
      parent.add(o);
      return o;
    }
    world.traverse(o => {
      if (o.isMesh) o.castShadow = false;
    });
    const plane = mesh(new T.PlaneGeometry(80, 80), new T.ShadowMaterial({
      opacity: .055
    }), 0, -.48, 0, scene);
    plane.rotation.x = -Math.PI / 2;
    plane.receiveShadow = true;
    const ring = mesh(new T.TorusGeometry(6.3, .018, 8, 120), gold, 0, 2.5, -2);
    ring.rotation.x = .45;
    ring.rotation.y = .2;
    function roundGeometry(w, h, d, r) {
      const s = new T.Shape;
      s.moveTo(-w / 2 + r, -h / 2);
      s.lineTo(w / 2 - r, -h / 2);
      s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
      s.lineTo(w / 2, h / 2 - r);
      s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
      s.lineTo(-w / 2 + r, h / 2);
      s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
      s.lineTo(-w / 2, -h / 2 + r);
      s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
      const g = new T.ExtrudeGeometry(s, {
        depth: d,
        bevelEnabled: true,
        bevelSegments: 3,
        steps: 1,
        bevelSize: .055,
        bevelThickness: .055,
        curveSegments: 10
      });
      g.translate(0, 0, -d / 2);
      return g;
    }
    const screenGroup = new T.Group;
    screenGroup.position.set(0, 3.35, 0);
    screenGroup.rotation.x = -.025;
    screenGroup.rotation.y = -.045;
    world.add(screenGroup);
    mesh(roundGeometry(10.5, 5.2, .17, .22), white, 0, 0, 0, screenGroup);
    mesh(roundGeometry(10.2, 4.9, .04, .12), teal, 0, 0, .18, screenGroup);
    const product = mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({
      color: 16777215,
      toneMapped: false
    }), 0, 0, .31, screenGroup);
    product.castShadow = false;
    const loader = new T.TextureLoader, textures = {};
    function texture(id, onload) {
      if (textures[id]) {
        onload(textures[id]);
        return;
      }
      loader.load("/showcase/media/" + id + ([ "hero", "guardian" ].includes(id) ? ".webp" : "-thumb.jpg"), t => {
        t.colorSpace = T.SRGBColorSpace;
        t.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
        textures[id] = t;
        onload(t);
        requestRender();
      }, undefined, () => {
        if (active.id === id || id === "hero" || id === "guardian") fallback();
      });
    }
    function imageRatio(t) {
      const image = t.image;
      return (image.naturalWidth || image.width) / (image.naturalHeight || image.height);
    }
    function visibleBottomAnchor(t) {
      /* Transparent export padding is not part of the character's feet. Read the existing image; do not crop or rescale its pixels. */ const image = t.image, w = image.naturalWidth || image.width, h = image.naturalHeight || image.height, c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      ctx.drawImage(image, 0, 0);
      const pixels = ctx.getImageData(0, 0, w, h).data;
      for (let y = h - 1; y >= 0; y--) for (let x = 0; x < w; x++) if (pixels[(y * w + x) * 4 + 3] > 0) return (h - y - 1) / h;
      return 0;
    }
    function containTexture(p, t, maxWidth, maxHeight) {
      const ratio = imageRatio(t), width = Math.min(maxWidth, maxHeight * ratio);
      p.material.map = t;
      p.material.needsUpdate = true;
      p.scale.set(width, width / ratio, 1);
    }
    product.name = "product-screen";
    sceneSelect = f => texture(f.id, t => {
      if (active.id !== f.id) return;
      containTexture(product, t, 10, 4.7);
      product.userData.feature = f.id;
      requestRender();
    });
    const charData = [ [ "hero", -4.65, 2.1, 4 ], [ "guardian", 4.7, 2.5, 3.6 ] ];
    charData.forEach(([id, x, z, height]) => {
      texture(id, t => {
        const sprite = new T.Sprite(new T.SpriteMaterial({
          map: t,
          toneMapped: false
        }));
        sprite.name = "character-" + id;
 /* Sprites already face the camera. Preserve the image ratio instead of stretching portrait art into a square. */        sprite.scale.set(height * imageRatio(t), height, 1);
        sprite.center.set(.5, visibleBottomAnchor(t));
        sprite.position.set(x, .6, z);
        world.add(sprite);
      });
    });
    function sideScreen(id, x, y, z, ang) {
      const g = new T.Group;
      g.position.set(x, y, z);
      g.rotation.y = ang;
      g.rotation.x = -.08;
      world.add(g);
      mesh(roundGeometry(2.4, 2.1, .15, .2), white, 0, 0, 0, g);
      texture(id, t => {
        const p = mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({
          toneMapped: false
        }), 0, 0, .19, g);
        p.name = "side-screen-" + id;
        containTexture(p, t, 2.16, 1.85);
        p.castShadow = false;
      });
      return g;
    }
    sideScreen("chess", -4.8, 6.6, -1.8, .16);
    sideScreen("hall", 4.9, 6.3, -2, -.16);
    function crystal(x, y, z, s, c) {
      const m = mesh(new T.OctahedronGeometry(s, 0), mat(c, .26, .15), x, y, z);
      m.rotation.z = .3;
      return m;
    }
    crystal(-6, 4.9, -1, .18, 16766841);
    crystal(6.1, 2.5, -1, .2, 9557212);
    world.traverse(o => {
      if (o.isMesh) o.castShadow = false;
    });
    const target = {
      x: 0,
      y: 0
    };
    let frame = null, visible = true, paused = false, dirty = 0;
    function resize() {
      const w = host.clientWidth, h = host.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      if (w < 650) {
        camera.fov = 43;
        camera.position.set(0, 4, 20);
        camera.lookAt(0, 3.6, 0);
      } else {
        camera.fov = 39;
        camera.position.set(0, 3.7, 17.8);
        camera.lookAt(0, 3.4, 0);
      }
      camera.updateProjectionMatrix();
      requestRender();
    }
    function draw() {
      frame = null;
      if (!sceneSelect || !visible || document.hidden) return;
      world.rotation.y += (target.y - world.rotation.y) * .1;
      world.rotation.x += (target.x - world.rotation.x) * .1;
      // Swap only after the product and character art have been drawn.
      if (product.userData.feature !== active.id || !textures.hero || !textures.guardian) return;
      renderer.render(scene, camera);
      if (!stage.classList.contains("webgl-ready")) {
        stage.classList.add("webgl-ready");
        motion.disabled = false;
        $("#scene-status").textContent = matchMedia("(pointer: coarse)").matches
          ? t("滑動切換視角", "Drag to tilt") : t("移動游標切換視角", "Move to tilt");
      }
      const moving = Math.abs(target.y - world.rotation.y) + Math.abs(target.x - world.rotation.x) > 2e-4;
      if (moving || dirty-- > 0) frame = requestAnimationFrame(draw);
    }
    function requestRender() {
      dirty = 2;
      if (frame === null && visible && !document.hidden) frame = requestAnimationFrame(draw);
    }
    host.addEventListener("pointermove", e => {
      if (paused) return;
      const r = host.getBoundingClientRect();
      target.y = ((e.clientX - r.left) / r.width - .5) * .14;
      target.x = ((e.clientY - r.top) / r.height - .5) * .035;
      requestRender();
    });
    host.addEventListener("pointerleave", () => {
      target.x = target.y = 0;
      requestRender();
    });
    host.addEventListener("pointercancel", () => {
      target.x = target.y = 0;
      requestRender();
    });
    host.addEventListener("pointerup", e => {
      if (e.pointerType === "touch") {
        target.x = target.y = 0;
        requestRender();
      }
    });
    const io = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible) requestRender(); else if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
    }, {
      threshold: .03
    });
    io.observe(stage);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      } else requestRender();
    });
    new ResizeObserver(resize).observe(host);
    function updateMotion() {
      motion.setAttribute("aria-pressed", String(paused));
      motion.textContent = paused ? t("啟用視角互動", "Resume 3D") : t("暫停視角互動", "Pause 3D");
      target.x = target.y = 0;
      requestRender();
    }
    motion.addEventListener("click", () => {
      paused = !paused;
      updateMotion();
    });
    updateMotion();
    renderer.domElement.addEventListener("webglcontextlost", e => {
      e.preventDefault();
      fallback();
      if (frame !== null) cancelAnimationFrame(frame);
    });
    resize();
    sceneSelect(active);
    requestRender();
  }
})();

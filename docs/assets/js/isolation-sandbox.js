(function () {
  var root = document.querySelector("[data-iso-sim]");
  if (!root) return;

  var stepBtn = root.querySelector("[data-iso-step]");
  var autoBtn = root.querySelector("[data-iso-auto]");
  var faultBtn = root.querySelector("[data-iso-fault]");
  var resetBtn = root.querySelector("[data-iso-reset]");
  var tierBtns = Array.from(root.querySelectorAll("[data-iso-tier]"));
  var tierBadge = root.querySelector("[data-iso-tier-badge]");
  var stepEls = Array.from(root.querySelectorAll("[data-iso-steps] > li"));
  var globalState = root.querySelector("[data-iso-global-state]");
  var pod3 = root.querySelector('[data-pod="env-demo-03"]');
  var pod3Status = root.querySelector("[data-pod3-status]");
  var pod3Meta = root.querySelector("[data-pod3-meta]");
  var logEl = root.querySelector("[data-iso-log]");
  var auditEl = root.querySelector("[data-iso-audit]");

  var tier = "process";
  var step = 0;
  var faulted = false;
  var timer = null;
  var lastReceipt = "";

  var STAGES = [
    {
      code: "INIT_BLUEPRINT",
      podStatus: "初始化中",
      meta: {
        process: "分配独立 Profile 目录 · 冻结环境参数清单（合成配置）",
        vm: "从干净基线快照 #vm-base-01 克隆差异盘"
      },
      ledger: function (t) {
        return {
          trace_id: "iso-synth-03",
          stage: "01_init",
          tier: t === "vm" ? "L2_vm_snapshot" : "L1_rust_job_object",
          profile_id: "env-demo-03",
          snapshot_base: t === "vm" ? "vm-base-01@sha256:9f2c...e1" : "profile-seed#301",
          real_credentials: false
        };
      }
    },
    {
      code: "PROCESS_SUPERVISION",
      podStatus: "作业锁监管",
      meta: {
        process: "CreateProcessW(SUSPENDED, inherit=FALSE) → AssignProcessToJobObject → Resume",
        vm: "拉起受控 VM 实例并绑定宿主机 Watchdog 生命周期句柄"
      },
      ledger: function (t) {
        return {
          trace_id: "iso-synth-03",
          stage: "02_supervision",
          ...(t === "vm" ? { vm_watchdog: "attached (simulated)" } : {
            win32_flags: "CREATE_SUSPENDED | bInheritHandles=FALSE",
            job_limit: "JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE"
          })
        };
      }
    },
    {
      code: "LOCK_AND_EGRESS",
      podStatus: "独占锁已持有",
      meta: {
        process: "持有 jjh.profile.lock · 独立出口 C 已校验 · AES-GCM 存储已解锁",
        vm: "独立虚拟网卡绑定出口 C · 隔离文件系统挂载完成"
      },
      ledger: function (t) {
        return {
          trace_id: "iso-synth-03",
          stage: "03_lock_egress",
          isolation_layer: t,
          egress_slot: "synth-egress-C",
          ...(t === "vm" ? { isolated_disk: "mounted (simulated)" } : {
            profile_lock: "jjh.profile.lock (exclusive)",
            kernel_honesty: "OfficialChromiumAdapter::UpstreamChromium",
            storage_cipher: "AES-256-GCM + Argon2id"
          })
        };
      }
    },
    {
      code: "SANDBOX_EVIDENCE",
      podStatus: "沙箱证据核验",
      meta: {
        process: "TokenIntegrityLevel=Low · TokenIsAppContainer=true 核验通过",
        vm: "VM 内存与磁盘快照边界核验通过 · 宿主机文件系统不可见"
      },
      ledger: function (t) {
        return {
          trace_id: "iso-synth-03",
          stage: "04_sandbox_verify",
          ...(t === "vm" ? { baseline_snapshot: "verified (simulated)" } : {
            process_role: "renderer",
            token_integrity: "Low",
            token_app_container: true
          })
        };
      }
    },
    {
      code: "LIFECYCLE_WARMUP",
      podStatus: "健康预热中",
      meta: {
        process: "节流预算内执行低噪连通自检与会话健康评分（98/100）",
        vm: "快照内低噪巡检完成 · 时区与出口一致性校验通过（99/100）"
      },
      ledger: function (t) {
        return {
          trace_id: "iso-synth-03",
          stage: "05_lifecycle_warmup",
          rate_budget: "within_limit",
          health_score: t === "vm" ? 99 : 98,
          peer_pods: ["env-demo-01:healthy", "env-demo-02:healthy"]
        };
      }
    },
    {
      code: "AUDIT_ARCHIVED",
      podStatus: "健康运行",
      meta: {
        process: "状态迁移与脱敏回执已归档 · 支持优雅 WM_CLOSE 回收",
        vm: "健康状态已记录 · 可按需归档快照或一键清零销毁"
      },
      ledger: function (t) {
        return {
          trace_id: "iso-synth-03",
          stage: "06_archived",
          status: "healthy",
          tier: t,
          recovery: t === "vm" ? "restore_baseline_snapshot" : "close_job_and_release_lock"
        };
      }
    }
  ];

  function showReceipt(key, label, fields) {
    if (logEl) logEl.textContent = JSON.stringify({ synthetic: true, ...fields }, null, 2);
    if (!auditEl || key === lastReceipt) return;
    lastReceipt = key;
    var entry = document.createElement("li");
    entry.textContent = label;
    auditEl.append(entry);
    if (auditEl.children.length > 12) auditEl.firstElementChild.remove();
  }

  function render() {
    tierBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.isoTier === tier));
    });
    if (tierBadge) {
      tierBadge.textContent = tier === "vm" ? "强隔离 · VM 基线快照边界" : "进程级 · Win32 JobObject";
    }
    stepEls.forEach(function (li, idx) {
      var active = !faulted && idx === step;
      li.classList.toggle("is-active", active);
      li.classList.toggle("is-done", !faulted && idx < step);
      li.classList.toggle("is-fault", faulted && idx === 5);
      if (active) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
    });

    if (faulted) {
      if (pod3) {
        pod3.classList.remove("is-healthy", "is-focus");
        pod3.classList.add("is-quarantined");
      }
      if (pod3Status) pod3Status.textContent = "已熔断回滚";
      if (pod3Meta) {
        pod3Meta.textContent = tier === "vm"
          ? "检测到出口异常 → 销毁脏 VM 并回滚快照 #vm-base-01（其余两舱 0 波及）"
          : "检测到出口异常 → 终止 JobObject 并释放 jjh.profile.lock（其余两舱 0 波及）";
      }
      if (globalState) {
        globalState.textContent = "单舱隔离回滚 · 其余 2 舱健康";
        globalState.classList.add("is-warn");
      }
      showReceipt("fault", tier === "vm" ? "故障 · 恢复基线快照" : "故障 · 结束作业并释放锁", {
        trace_id: "iso-synth-03",
        event: "QUARANTINE_AND_ROLLBACK",
        fault_injected: "egress_timeout_synthetic",
        action: tier === "vm" ? "restore_baseline_snapshot" : "close_job_and_release_lock",
        cooldown_sec: 30,
        affected_pods: ["env-demo-03"]
      });
      return;
    }

    var current = STAGES[step];
    if (pod3) {
      pod3.classList.remove("is-quarantined");
      pod3.classList.toggle("is-healthy", step === STAGES.length - 1);
      pod3.classList.toggle("is-focus", step < STAGES.length - 1);
    }
    if (pod3Status) pod3Status.textContent = current.podStatus;
    if (pod3Meta) pod3Meta.textContent = current.meta[tier];
    if (globalState) {
      globalState.textContent = step === STAGES.length - 1 ? "演练完成 · 三舱健康" : "演练进行中 · 两舱健康";
      globalState.classList.remove("is-warn");
    }
    showReceipt(current.code, current.podStatus, current.ledger(tier));
  }

  function stopAuto() {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
    }
    if (autoBtn) {
      autoBtn.setAttribute("aria-pressed", "false");
      autoBtn.textContent = "自动循环演示";
    }
  }

  function reset() {
    stopAuto();
    faulted = false;
    step = 0;
    lastReceipt = "";
    auditEl?.replaceChildren();
    render();
  }

  stepBtn?.addEventListener("click", function () {
    stopAuto();
    if (faulted) {
      faulted = false;
      step = 0;
    } else {
      step = (step + 1) % STAGES.length;
    }
    render();
  });

  autoBtn?.addEventListener("click", function () {
    if (timer) {
      stopAuto();
      return;
    }
    faulted = false;
    autoBtn.setAttribute("aria-pressed", "true");
    autoBtn.textContent = "暂停演示";
    timer = window.setInterval(function () {
      step = (step + 1) % STAGES.length;
      render();
    }, 1500);
    render();
  });

  faultBtn?.addEventListener("click", function () {
    stopAuto();
    faulted = true;
    render();
  });

  resetBtn?.addEventListener("click", reset);

  tierBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (tier === btn.dataset.isoTier) return;
      tier = btn.dataset.isoTier;
      reset();
    });
  });

  stepEls.forEach(function (li, idx) {
    li.addEventListener("click", function () {
      stopAuto();
      faulted = false;
      step = idx;
      render();
    });
  });

  render();
})();

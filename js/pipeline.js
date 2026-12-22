window.LinuxIOStudy = window.LinuxIOStudy || {};

(function (S) {
  S.renderMasterSVG = function () {
    return (
      '<svg viewBox="0 0 940 764" role="img" aria-label="Thomas-Krenn 및 Brendan Gregg 스타일의 Linux Storage I/O Stack 전체 구조 다이어그램">' +
      '<defs>' +
      '<marker id="st-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--ok)" /></marker>' +
      '<marker id="st-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--warn)" /></marker>' +
      '<marker id="st-err" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--err)" /></marker>' +
      '<marker id="st-mem" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--axis-mem)" /></marker>' +
      '<marker id="st-pri" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--primary)" /></marker>' +
      '</defs>' +

      /* =================== ZONE BACKGROUNDS =================== */
      /* User Space */
      '<rect x="10" y="10" width="920" height="106" rx="10" fill="var(--card)" stroke="var(--border)" stroke-width="1.2" />' +
      '<text x="24" y="28" font-size="12" font-weight="800" fill="var(--text-muted)">USER SPACE (애플리케이션 · I/O 인터페이스)</text>' +

      /* User / Kernel Boundary */
      '<line x1="18" y1="128" x2="922" y2="128" stroke="var(--border-strong)" stroke-width="1.4" stroke-dasharray="6 5" />' +
      '<rect x="260" y="117" width="420" height="22" rx="11" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1" />' +
      '<text x="470" y="132" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text-muted)">Syscall (SCI)  ·  Page Fault Trap  ·  VFIO / MMIO Bypass</text>' +

      /* Kernel Space */
      '<rect x="10" y="140" width="920" height="446" rx="10" fill="var(--surface)" stroke="var(--border)" stroke-width="1.2" />' +
      '<text x="24" y="157" font-size="12" font-weight="800" fill="var(--axis-mem)">VIRTUAL MEMORY (커널 메모리 축)</text>' +
      '<text x="246" y="157" font-size="12" font-weight="800" fill="var(--axis-io)">LINUX STORAGE I/O SUBSYSTEM (커널 스토리지 축)</text>' +

      /* SPDK Kernel Bypass Lane Frame */
      '<rect x="774" y="164" width="142" height="414" rx="8" fill="var(--card)" fill-opacity="0.45" stroke="var(--border-strong)" stroke-width="1.2" stroke-dasharray="5 4" />' +
      '<text x="845" y="346" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--text-muted)">SPDK</text>' +
      '<text x="845" y="366" text-anchor="middle" font-size="12" fill="var(--text-muted)">Kernel Bypass</text>' +
      '<text x="845" y="385" text-anchor="middle" font-size="12" fill="var(--text-muted)">L2~L4 우회</text>' +
      '<text x="845" y="404" text-anchor="middle" font-size="12" fill="var(--text-muted)">(VFIO Direct)</text>' +

      /* Multi-Queue Block Layer outer container */
      '<rect x="246" y="458" width="512" height="64" rx="8" fill="var(--card)" fill-opacity="0.55" stroke="var(--info)" stroke-width="1.2" stroke-dasharray="5 3" />' +
      '<text x="256" y="473" font-size="12" font-weight="700" fill="var(--info)">Multi-Queue Block Layer (blk-mq)</text>' +

      /* Hardware Space */
      '<rect x="10" y="598" width="920" height="156" rx="10" fill="var(--card)" stroke="var(--border)" stroke-width="1.2" />' +
      '<text x="24" y="616" font-size="12" font-weight="800" fill="var(--text-muted)">HARDWARE &amp; PHYSICAL STORAGE</text>' +

      /* =================== EDGES (BEHIND NODES OR CLEAN GAPS) =================== */
      /* User -> Kernel */
      '<path class="svg-edge" data-edge="e-app-vma" d="M 127 102 L 127 162" fill="none" stroke="var(--axis-mem)" stroke-width="2.4" marker-end="url(#st-mem)" />' +
      '<path class="svg-edge" data-edge="e-posix-vfs" d="M 339 102 L 339 162" fill="none" stroke="var(--primary)" stroke-width="2.6" marker-end="url(#st-pri)" />' +
      '<path class="svg-edge" data-edge="e-odir-vfs" d="M 518 102 L 518 162" fill="none" stroke="var(--ok)" stroke-width="2.6" marker-end="url(#st-ok)" />' +
      '<path class="svg-edge" data-edge="e-uring-vfs" d="M 681 102 L 681 162" fill="none" stroke="var(--info)" stroke-width="2.6" marker-end="url(#st-pri)" />' +
      '<path class="svg-edge" data-edge="e-app-posix" d="M 230 70 L 244 70" fill="none" stroke="var(--primary)" stroke-width="2.2" marker-start="url(#st-pri)" marker-end="url(#st-pri)" />' +
      '<path class="svg-edge" data-edge="e-app-spdk" d="M 230 48 L 771 48" fill="none" stroke="var(--ok)" stroke-width="2.2" stroke-dasharray="5 3" marker-end="url(#st-ok)" />' +

      /* Kernel VM vertical */
      '<path class="svg-edge" data-edge="e-vma-vfs" d="M 230 193 L 244 193" fill="none" stroke="var(--axis-mem)" stroke-width="2.4" marker-start="url(#st-mem)" marker-end="url(#st-mem)" />' +
      '<path class="svg-edge" data-edge="e-vma-pt" d="M 127 222 L 127 236" fill="none" stroke="var(--axis-mem)" stroke-width="2.4" marker-end="url(#st-mem)" />' +
      '<path class="svg-edge" data-edge="e-pt-fault" d="M 127 304 L 127 320" fill="none" stroke="var(--err)" stroke-width="2.4" marker-end="url(#st-err)" />' +
      '<path class="svg-edge" data-edge="e-pt-pc" d="M 230 271 L 244 271" fill="none" stroke="var(--ok)" stroke-width="3" marker-start="url(#st-ok)" marker-end="url(#st-ok)" />' +
      '<path class="svg-edge" data-edge="e-fault-fs" d="M 230 352 L 244 352" fill="none" stroke="var(--warn)" stroke-width="2.4" marker-end="url(#st-warn)" />' +

      /* Kernel Storage vertical & branching */
      '<path class="svg-edge" data-edge="e-vfs-pc" d="M 405 222 L 405 236" fill="none" stroke="var(--warn)" stroke-width="2.6" marker-start="url(#st-warn)" marker-end="url(#st-warn)" />' +
      '<path class="svg-edge" data-edge="e-vfs-gup" d="M 669 222 L 669 236" fill="none" stroke="var(--ok)" stroke-width="2.6" marker-end="url(#st-ok)" />' +
      '<path class="svg-edge" data-edge="e-pc-fs" d="M 369 304 L 369 320" fill="none" stroke="var(--warn)" stroke-width="2.6" marker-start="url(#st-warn)" marker-end="url(#st-warn)" />' +
      '<path class="svg-edge" data-edge="e-gup-fs" d="M 610 304 L 610 314 L 440 314 L 440 320" fill="none" stroke="var(--ok)" stroke-width="2.4" marker-end="url(#st-ok)" />' +
      '<path class="svg-edge" data-edge="e-vfs-raw" d="M 722 222 L 722 320" fill="none" stroke="var(--info)" stroke-width="2.4" stroke-dasharray="4 3" marker-end="url(#st-pri)" />' +
      '<path class="svg-edge" data-edge="e-fs-dm" d="M 369 382 L 369 396" fill="none" stroke="var(--warn)" stroke-width="2.5" marker-start="url(#st-warn)" marker-end="url(#st-warn)" />' +
      '<path class="svg-edge" data-edge="e-raw-dm" d="M 712 382 L 712 396" fill="none" stroke="var(--info)" stroke-width="2.5" marker-end="url(#st-pri)" />' +
      '<path class="svg-edge" data-edge="e-dm-bio" d="M 320 444 L 320 476" fill="none" stroke="var(--warn)" stroke-width="2.5" marker-end="url(#st-warn)" />' +
      '<path class="svg-edge" data-edge="e-bio-sched" d="M 386 497 L 398 497" fill="none" stroke="var(--info)" stroke-width="2.4" marker-end="url(#st-pri)" />' +
      '<path class="svg-edge" data-edge="e-sched-mq" d="M 594 497 L 606 497" fill="none" stroke="var(--info)" stroke-width="2.4" marker-end="url(#st-pri)" />' +
      '<path class="svg-edge" data-edge="e-mq-nvme" d="M 679 516 L 679 528 L 349 528 L 349 532" fill="none" stroke="var(--ok)" stroke-width="2.5" marker-end="url(#st-ok)" />' +
      '<path class="svg-edge" data-edge="e-drv-dma" d="M 349 578 L 349 622" fill="none" stroke="var(--ok)" stroke-width="2.8" marker-start="url(#st-ok)" marker-end="url(#st-ok)" />' +

      /* SPDK Bypass straight down */
      '<path class="svg-edge" data-edge="e-spdk-lane" d="M 845 102 L 845 622" fill="none" stroke="var(--ok)" stroke-width="3.6" marker-start="url(#st-ok)" marker-end="url(#st-ok)" />' +

      /* Hardware memory & DMA paths */
      '<path class="svg-edge" data-edge="e-va-tlb" d="M 24 70 L 16 70 L 16 652 L 22 652" fill="none" stroke="var(--axis-mem)" stroke-width="2.8" stroke-linejoin="round" marker-end="url(#st-mem)" />' +
      '<path class="svg-edge" data-edge="e-pt-tlb" d="M 127 304 L 127 622" fill="none" stroke="var(--axis-mem)" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#st-mem)" />' +
      '<path class="svg-edge" data-edge="e-tlb-dram" d="M 127 676 L 127 692" fill="none" stroke="var(--ok)" stroke-width="3" marker-start="url(#st-ok)" marker-end="url(#st-ok)" />' +
      '<path class="svg-edge" data-edge="e-dma-dram" d="M 290 676 L 290 692" fill="none" stroke="var(--ok)" stroke-width="3" marker-start="url(#st-ok)" marker-end="url(#st-ok)" />' +
      '<path class="svg-edge" data-edge="e-dma-ssd" d="M 580 676 L 580 692" fill="none" stroke="var(--warn)" stroke-width="3" marker-start="url(#st-warn)" marker-end="url(#st-warn)" />' +
      '<path class="svg-edge" data-edge="e-direct-dma" d="M 554 624 L 554 606 L 766 606 L 766 102 L 518 102" fill="none" stroke="var(--ok)" stroke-width="2.6" stroke-dasharray="7 4" stroke-linejoin="round" marker-start="url(#st-ok)" marker-end="url(#st-ok)" />' +
      '<path class="svg-edge" data-edge="e-cpu-copy" d="M 405 238 L 405 104" fill="none" stroke="var(--err)" stroke-width="2.8" stroke-dasharray="5 3" marker-start="url(#st-err)" marker-end="url(#st-err)" />' +

      /* =================== CLICKABLE NODES =================== */
      /* ZONE 1: USER SPACE */
      '<g class="svg-node is-clickable" data-node="u_app" data-concept="mmap">' +
      '<rect class="node-box" x="24" y="38" width="206" height="64" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.5" />' +
      '<text x="127" y="64" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">Application &amp; VA (*p)</text>' +
      '<text x="127" y="84" text-anchor="middle" font-size="12" fill="var(--text-muted)">mmap() · 유저 버퍼</text></g>' +

      '<g class="svg-node is-clickable" data-node="u_posix" data-concept="buffered-io">' +
      '<rect class="node-box" x="246" y="38" width="186" height="64" rx="8" fill="var(--card)" stroke="var(--primary)" stroke-width="1.5" />' +
      '<text x="339" y="64" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">POSIX read() / write()</text>' +
      '<text x="339" y="84" text-anchor="middle" font-size="12" fill="var(--text-muted)">기본 Buffered I/O</text></g>' +

      '<g class="svg-node is-clickable" data-node="u_odirect" data-concept="o-direct">' +
      '<rect class="node-box" x="446" y="38" width="144" height="64" rx="8" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.5" />' +
      '<text x="518" y="64" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">O_DIRECT</text>' +
      '<text x="518" y="84" text-anchor="middle" font-size="12" fill="var(--text-muted)">Page Cache 우회</text></g>' +

      '<g class="svg-node is-clickable" data-node="u_uring" data-concept="io-uring">' +
      '<rect class="node-box" x="604" y="38" width="154" height="64" rx="8" fill="var(--info-soft)" stroke="var(--info)" stroke-width="1.5" />' +
      '<text x="681" y="64" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">io_uring</text>' +
      '<text x="681" y="84" text-anchor="middle" font-size="12" fill="var(--text-muted)">공유 SQ/CQ 링</text></g>' +

      '<g class="svg-node is-clickable" data-node="u_spdk" data-concept="spdk">' +
      '<rect class="node-box" x="774" y="38" width="142" height="64" rx="8" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.5" />' +
      '<text x="845" y="64" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">SPDK (User Drv)</text>' +
      '<text x="845" y="84" text-anchor="middle" font-size="12" fill="var(--text-muted)">VFIO · 폴링</text></g>' +

      /* ZONE 2: KERNEL SPACE */
      /* Row 2A */
      '<g class="svg-node is-clickable" data-node="k_vma" data-concept="vma">' +
      '<rect class="node-box" x="24" y="164" width="206" height="58" rx="8" fill="var(--card)" stroke="var(--axis-mem)" stroke-width="1.4" />' +
      '<text x="127" y="189" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">VMA (vm_area_struct)</text>' +
      '<text x="127" y="208" text-anchor="middle" font-size="12" fill="var(--text-muted)">가상 주소 구간 목록</text></g>' +

      '<g class="svg-node is-clickable" data-node="k_vfs" data-concept="vfs">' +
      '<rect class="node-box" x="246" y="164" width="512" height="58" rx="8" fill="var(--card)" stroke="var(--axis-io)" stroke-width="1.5" />' +
      '<text x="502" y="189" text-anchor="middle" font-size="13.5" font-weight="800" fill="var(--text)">Virtual File System (VFS)</text>' +
      '<text x="502" y="208" text-anchor="middle" font-size="12" fill="var(--text-muted)">struct file (O_DIRECT 등)  ·  inode  ·  dentry (dcache / icache)</text></g>' +

      /* Row 2B */
      '<g class="svg-node is-clickable" data-node="k_pt" data-concept="page-table">' +
      '<rect class="node-box" x="24" y="238" width="206" height="66" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.6" />' +
      '<text x="127" y="266" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">Page Table (PTE)</text>' +
      '<text x="127" y="287" text-anchor="middle" font-size="12" fill="var(--text-muted)">VPN -&gt; PFN · 권한/Dirty</text></g>' +

      '<g class="svg-node is-clickable" data-node="k_pcache" data-concept="page-cache">' +
      '<rect class="node-box" x="246" y="238" width="318" height="66" rx="8" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="1.7" />' +
      '<text x="405" y="266" text-anchor="middle" font-size="13.5" font-weight="800" fill="var(--text)">OS Page Cache / Buffer Cache</text>' +
      '<text x="405" y="287" text-anchor="middle" font-size="12" fill="var(--text-muted)">XArray · Clean/Dirty Folio · Read-Ahead</text></g>' +

      '<g class="svg-node is-clickable" data-node="k_gup" data-concept="page-fault-gup">' +
      '<rect class="node-box" x="580" y="238" width="178" height="66" rx="8" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.5" />' +
      '<text x="669" y="266" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">Direct I/O · GUP Pin</text>' +
      '<text x="669" y="287" text-anchor="middle" font-size="12" fill="var(--text-muted)">캐시 우회 · PFN 고정</text></g>' +

      /* Row 2C */
      '<g class="svg-node is-clickable" data-node="k_fault" data-concept="page-fault-gup">' +
      '<rect class="node-box" x="24" y="322" width="206" height="60" rx="8" fill="var(--card)" stroke="var(--border-strong)" stroke-width="1.4" />' +
      '<text x="127" y="347" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">Page Fault &amp; kswapd</text>' +
      '<text x="127" y="367" text-anchor="middle" font-size="12" fill="var(--text-muted)">Minor/Major Fault · 회수</text></g>' +

      '<g class="svg-node is-clickable" data-node="k_fs_local" data-concept="fs-local">' +
      '<rect class="node-box" x="246" y="322" width="246" height="60" rx="8" fill="var(--card)" stroke="var(--axis-io)" stroke-width="1.5" />' +
      '<text x="369" y="347" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">Disk File Systems</text>' +
      '<text x="369" y="367" text-anchor="middle" font-size="12" fill="var(--text-muted)">ext4 · XFS · Btrfs · F2FS</text></g>' +

      '<g class="svg-node is-clickable" data-node="k_fs_other" data-concept="fs-other">' +
      '<rect class="node-box" x="504" y="322" width="150" height="60" rx="8" fill="var(--card)" stroke="var(--border-strong)" stroke-width="1.4" />' +
      '<text x="579" y="347" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">FUSE·Overlay·NFS</text>' +
      '<text x="579" y="367" text-anchor="middle" font-size="12" fill="var(--text-muted)">스택 · 네트워크 FS</text></g>' +

      '<g class="svg-node is-clickable" data-node="k_raw" data-concept="raw-block">' +
      '<rect class="node-box" x="666" y="322" width="92" height="60" rx="8" fill="var(--info-soft)" stroke="var(--info)" stroke-width="1.4" />' +
      '<text x="712" y="347" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">Raw Dev</text>' +
      '<text x="712" y="367" text-anchor="middle" font-size="12" fill="var(--text-muted)">/dev/nvme</text></g>' +

      /* Row 2D */
      '<g class="svg-node is-clickable" data-node="k_dm" data-concept="device-mapper">' +
      '<rect class="node-box" x="246" y="398" width="512" height="46" rx="8" fill="var(--card)" stroke="var(--border-strong)" stroke-width="1.4" />' +
      '<text x="502" y="426" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">Device Mapper (LVM · dm-crypt · dm-thin)  |  MD RAID  [선택 계층]</text></g>' +

      /* Row 2E: blk-mq sub-components */
      '<g class="svg-node is-clickable" data-node="k_bio" data-concept="bio">' +
      '<rect class="node-box" x="254" y="478" width="132" height="38" rx="7" fill="var(--info-soft)" stroke="var(--info)" stroke-width="1.4" />' +
      '<text x="320" y="502" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">BIO (struct bio)</text></g>' +

      '<g class="svg-node is-clickable" data-node="k_sched" data-concept="io-scheduler">' +
      '<rect class="node-box" x="400" y="478" width="194" height="38" rx="7" fill="var(--card)" stroke="var(--info)" stroke-width="1.4" />' +
      '<text x="497" y="502" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">Sched: none/mq-dl/BFQ</text></g>' +

      '<g class="svg-node is-clickable" data-node="k_blkmq" data-concept="blk-mq">' +
      '<rect class="node-box" x="608" y="478" width="142" height="38" rx="7" fill="var(--info-soft)" stroke="var(--info)" stroke-width="1.4" />' +
      '<text x="679" y="502" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">SW / HW Queues</text></g>' +

      /* Row 2F: Drivers */
      '<g class="svg-node is-clickable" data-node="k_nvme_drv" data-concept="nvme-driver">' +
      '<rect class="node-box" x="246" y="534" width="206" height="44" rx="8" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.5" />' +
      '<text x="349" y="561" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">NVMe Driver (pci·tcp·rdma)</text></g>' +

      '<g class="svg-node is-clickable" data-node="k_other_drv" data-concept="other-drivers">' +
      '<rect class="node-box" x="464" y="534" width="294" height="44" rx="8" fill="var(--card)" stroke="var(--border-strong)" stroke-width="1.4" />' +
      '<text x="611" y="561" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">SCSI (sd)  ·  AHCI (SATA)  ·  virtio-blk</text></g>' +

      /* ZONE 3: HARDWARE */
      '<g class="svg-node is-clickable" data-node="hw_tlb" data-concept="tlb">' +
      '<rect class="node-box" x="24" y="624" width="206" height="56" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.6" />' +
      '<text x="127" y="649" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">CPU MMU · TLB · L1~L3</text>' +
      '<text x="127" y="668" text-anchor="middle" font-size="12" fill="var(--text-muted)">VA-&gt;PA SRAM 캐시 (~1ns)</text></g>' +

      '<g class="svg-node is-clickable" data-node="hw_dma" data-concept="dma-iommu">' +
      '<rect class="node-box" x="246" y="624" width="670" height="56" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.6" />' +
      '<text x="581" y="649" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text)">PCIe Bus  ·  DMA Engine  ·  IOMMU (IOTLB)  ·  MSI-X</text>' +
      '<text x="581" y="668" text-anchor="middle" font-size="12" fill="var(--text-muted)">Doorbell · IOVA-&gt;PA 주소 변환 및 격리 · CPU 없이 데이터 전송</text></g>' +

      '<g class="svg-node is-clickable" data-node="hw_dram" data-concept="dram">' +
      '<rect class="node-box" x="24" y="694" width="324" height="52" rx="8" fill="var(--card)" stroke="var(--primary)" stroke-width="1.5" />' +
      '<text x="186" y="717" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">Physical DRAM (PFN 프레임)</text>' +
      '<text x="186" y="735" text-anchor="middle" font-size="12" fill="var(--text-muted)">Page Table · Page Cache · 유저 버퍼 공존</text></g>' +

      '<g class="svg-node is-clickable" data-node="hw_ssd" data-concept="nvme-ssd">' +
      '<rect class="node-box" x="366" y="694" width="550" height="52" rx="8" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="1.6" />' +
      '<text x="641" y="717" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">NVMe SSD (SQ/CQ · FTL · 내부 DRAM/SLC · NAND)  |  SATA SSD · HDD</text>' +
      '<text x="641" y="735" text-anchor="middle" font-size="12" fill="var(--text-muted)">영구 저장 매체 (내부 GC · FLUSH / FUA)</text></g>' +

      /* =================== DYNAMIC BADGES =================== */
      '<g class="svg-badge is-hidden-badge" data-badge="b-copy"><rect x="315" y="138" width="180" height="22" rx="11" fill="var(--err)" /><text x="405" y="153" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">CPU 복사 (memcpy)</text></g>' +
      '<g class="svg-badge is-hidden-badge" data-badge="b-bypass-pc"><rect x="330" y="226" width="150" height="22" rx="11" fill="var(--err)" /><text x="405" y="241" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Page Cache 우회</text></g>' +
      '<g class="svg-badge is-hidden-badge" data-badge="b-bypass-fs"><rect x="330" y="310" width="150" height="22" rx="11" fill="var(--err)" /><text x="405" y="325" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">FS · 캐시 우회</text></g>' +
      '<g class="svg-badge is-hidden-badge" data-badge="b-bypass-k"><rect x="776" y="276" width="138" height="22" rx="11" fill="var(--err)" /><text x="845" y="291" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Kernel Bypass</text></g>' +
      '<g class="svg-badge is-hidden-badge" data-badge="b-dirty"><rect x="444" y="226" width="120" height="22" rx="11" fill="var(--warn)" /><text x="504" y="241" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Dirty 표시</text></g>' +
      '<g class="svg-badge is-hidden-badge" data-badge="b-pte"><rect x="172" y="260" width="132" height="22" rx="11" fill="var(--ok)" /><text x="238" y="275" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">PTE 직접 연결</text></g>' +
      '<g class="svg-badge is-hidden-badge" data-badge="b-tlb"><rect x="52" y="610" width="150" height="22" rx="11" fill="var(--ok)" /><text x="127" y="625" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">TLB Hit (~1ns)</text></g>' +
      '<g class="svg-badge is-hidden-badge" data-badge="b-dma"><rect x="588" y="596" width="160" height="22" rx="11" fill="var(--ok)" /><text x="668" y="611" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Direct DMA (복사 0)</text></g>' +
      '</svg>'
    );
  };

  S.MASTER_SCENARIOS = {
    buffered: {
      read: [
        {
          title: '1. POSIX read() -> VFS 진입',
          detail: '앱이 read(fd, buf, len)를 호출하면 Syscall을 거쳐 VFS가 파일 권한과 오프셋(f_pos)을 확인하고 대상 파일시스템으로 위임합니다.',
          nodes: ['u_app', 'u_posix', 'k_vfs'],
          edges: ['e-app-posix', 'e-posix-vfs'],
          badges: [],
          symbols: ['sys_read()', 'vfs_read()'],
        },
        {
          title: '2. Page Cache 조회 (Miss 시 Disk FS 진입)',
          detail: 'VFS가 Page Cache의 XArray를 조회합니다. 캐시에 없으면 Cache Miss로 Disk File System(ext4/XFS)에 Extent LBA 조회를 요청합니다.',
          nodes: ['k_vfs', 'k_pcache', 'k_fs_local'],
          edges: ['e-vfs-pc', 'e-pc-fs'],
          badges: [],
          symbols: ['filemap_read()', 'Cache Miss'],
        },
        {
          title: '3. DM/RAID -> blk-mq -> NVMe 드라이버',
          detail: 'FS가 만든 BIO가 선택 계층(LVM/dm-crypt/RAID)과 blk-mq(Scheduler, SW/HW 큐)를 거쳐 NVMe 드라이버의 SQ 명령(SQE)으로 변환됩니다.',
          nodes: ['k_fs_local', 'k_dm', 'k_bio', 'k_sched', 'k_blkmq', 'k_nvme_drv'],
          edges: ['e-fs-dm', 'e-dm-bio', 'e-bio-sched', 'e-sched-mq', 'e-mq-nvme'],
          badges: [],
          symbols: ['submit_bio()', 'blk-mq', 'nvme_queue_rq()'],
        },
        {
          title: '4. 1차 DMA: NVMe SSD -> DRAM (Page Cache)',
          detail: 'Doorbell을 받은 NVMe DMA 엔진이 IOMMU/IOTLB 변환을 거쳐 데이터를 물리 DRAM의 Page Cache 프레임에 채웁니다.',
          nodes: ['k_nvme_drv', 'hw_dma', 'hw_ssd', 'hw_dram'],
          edges: ['e-drv-dma', 'e-dma-ssd', 'e-dma-dram'],
          badges: [],
          symbols: ['DMA Engine', 'IOMMU', 'Read-Ahead'],
        },
        {
          title: '5. 2차 CPU 복사: Page Cache -> 유저 버퍼',
          detail: 'CPU가 커널 Page Cache에서 유저 버퍼로 copy_to_user() 복사를 수행합니다. 재읽기 때는 3~4단계를 생략하고 여기서 바로 반환합니다.',
          nodes: ['k_pcache', 'u_posix', 'u_app'],
          edges: ['e-cpu-copy', 'e-app-posix'],
          badges: ['b-copy'],
          symbols: ['copy_to_user()', 'Cache Hit 시 여기만 실행'],
        },
      ],
      write: [
        {
          title: '1. POSIX write() -> VFS 진입',
          detail: 'write(fd, buf, len)가 VFS로 들어와 권한과 파일 크기 제한, 쓰기 락을 확인합니다.',
          nodes: ['u_app', 'u_posix', 'k_vfs'],
          edges: ['e-app-posix', 'e-posix-vfs'],
          badges: [],
          symbols: ['sys_write()', 'vfs_write()'],
        },
        {
          title: '2. CPU 복사 및 Dirty 표시 후 즉시 반환',
          detail: '유저 버퍼 내용을 Page Cache로 복사(copy_from_user)하고 Dirty로 표시한 뒤 디스크 쓰기 전에 바로 반환합니다.',
          nodes: ['u_posix', 'k_pcache', 'hw_dram'],
          edges: ['e-cpu-copy'],
          badges: ['b-copy', 'b-dirty'],
          symbols: ['copy_from_user()', 'folio_mark_dirty()'],
        },
        {
          title: '3. 비동기 Writeback: FS -> DM -> blk-mq',
          detail: '백그라운드 Flusher 또는 fsync() 시점에 Dirty Page들이 BIO로 묶여 FS, DM/RAID, blk-mq를 거쳐 NVMe 드라이버로 내려갑니다.',
          nodes: ['k_pcache', 'k_fs_local', 'k_dm', 'k_bio', 'k_sched', 'k_blkmq', 'k_nvme_drv'],
          edges: ['e-pc-fs', 'e-fs-dm', 'e-dm-bio', 'e-bio-sched', 'e-sched-mq', 'e-mq-nvme'],
          badges: ['b-dirty'],
          symbols: ['bdi_writeback', 'fsync()'],
        },
        {
          title: '4. DMA 쓰기: DRAM -> NVMe SSD',
          detail: 'PCIe/DMA/IOMMU를 통해 DRAM에서 NVMe SSD(FTL·내부 캐시·NAND)로 최종 기록됩니다.',
          nodes: ['k_nvme_drv', 'hw_dma', 'hw_dram', 'hw_ssd'],
          edges: ['e-drv-dma', 'e-dma-dram', 'e-dma-ssd'],
          badges: [],
          symbols: ['NVMe WRITE', 'FTL'],
        },
      ],
    },
    odirect: {
      read: [
        {
          title: '1. 정렬 버퍼로 O_DIRECT read() 호출',
          detail: '512B/4KB로 정렬된 버퍼로 read()를 호출합니다. VFS는 struct file의 O_DIRECT 플래그를 보고 일반 캐시 경로 대신 Direct I/O 분기를 탑니다.',
          nodes: ['u_app', 'u_odirect', 'k_vfs'],
          edges: ['e-odir-vfs'],
          badges: [],
          symbols: ['O_DIRECT', 'IOCB_DIRECT'],
        },
        {
          title: '2. Page Cache 우회 + GUP로 유저 PFN 고정',
          detail: 'OS Page Cache는 건너뛰고(우회), Page Table에서 유저 버퍼 물리 프레임(PFN)을 찾아 GUP(pin_user_pages)로 DMA 중 고정합니다.',
          nodes: ['k_vfs', 'k_gup', 'k_pt', 'k_pcache'],
          edges: ['e-vfs-gup', 'e-pt-pc'],
          badges: ['b-bypass-pc'],
          symbols: ['pin_user_pages()', 'iomap_dio_rw()'],
        },
        {
          title: '3. 커널 FS · DM · blk-mq · 드라이버 통과',
          detail: 'O_DIRECT는 Kernel Bypass가 아닙니다. 파일시스템 Extent 매핑, DM/RAID, BIO, blk-mq, NVMe 드라이버는 그대로 통과합니다.',
          nodes: ['k_gup', 'k_fs_local', 'k_dm', 'k_bio', 'k_sched', 'k_blkmq', 'k_nvme_drv'],
          edges: ['e-gup-fs', 'e-fs-dm', 'e-dm-bio', 'e-bio-sched', 'e-sched-mq', 'e-mq-nvme'],
          badges: [],
          symbols: ['Not Kernel Bypass', 'blk-mq'],
        },
        {
          title: '4. 1단계 Direct DMA (NVMe -> 유저 버퍼)',
          detail: 'NVMe가 Page Cache를 거치지 않고 IOMMU/DMA를 통해 정렬된 유저 버퍼로 직접 데이터를 씁니다(CPU 복사 0회).',
          nodes: ['hw_ssd', 'hw_dma', 'u_odirect', 'u_app'],
          edges: ['e-dma-ssd', 'e-direct-dma'],
          badges: ['b-dma'],
          symbols: ['Direct DMA', 'unpin_user_pages()'],
        },
      ],
      write: [
        {
          title: '1. 정렬 버퍼로 O_DIRECT write() 호출',
          detail: 'DMA 완료 전까지 버퍼를 수정하지 않은 채 write()를 호출해 VFS의 Direct I/O 분기로 진입합니다.',
          nodes: ['u_odirect', 'k_vfs', 'k_gup'],
          edges: ['e-odir-vfs', 'e-vfs-gup'],
          badges: [],
          symbols: ['O_DIRECT', 'write()'],
        },
        {
          title: '2. Page Cache 우회 (겹친 캐시는 무효화)',
          detail: 'Dirty Page를 만들지 않고, 기존 Page Cache에 겹친 페이지가 있으면 먼저 Flush·Invalidate합니다.',
          nodes: ['k_pcache', 'k_gup', 'k_pt'],
          edges: ['e-pt-pc'],
          badges: ['b-bypass-pc'],
          symbols: ['invalidate_inode_pages2()'],
        },
        {
          title: '3. FS · DM · blk-mq · NVMe 드라이버 제출',
          detail: '새 공간 할당이 필요하면 FS 저널과 메타데이터 락이 개입할 수 있으며, BIO가 blk-mq와 NVMe 드라이버로 내려갑니다.',
          nodes: ['k_gup', 'k_fs_local', 'k_dm', 'k_bio', 'k_blkmq', 'k_nvme_drv'],
          edges: ['e-gup-fs', 'e-fs-dm', 'e-dm-bio', 'e-mq-nvme'],
          badges: [],
          symbols: ['submit_bio()', 'Extent Alloc'],
        },
        {
          title: '4. 1단계 Direct DMA 쓰기 (영속성은 fsync 별도)',
          detail: '유저 버퍼에서 NVMe SSD로 직접 DMA 전송합니다. 메타데이터·SSD 내부 캐시 영속성은 fsync()/O_DSYNC로 별도 보장합니다.',
          nodes: ['u_odirect', 'hw_dma', 'hw_ssd'],
          edges: ['e-direct-dma', 'e-dma-ssd'],
          badges: ['b-dma'],
          symbols: ['Direct DMA', 'fsync() / O_DSYNC'],
        },
      ],
    },
    mmap: {
      read: [
        {
          title: '1. mmap(fd): VMA <-> VFS 연결만 등록',
          detail: '디스크 I/O 없이 L2 VMA 목록에 파일 매핑 구간을 추가합니다. 가상 메모리 축과 스토리지 축이 여기서 연결됩니다.',
          nodes: ['u_app', 'k_vma', 'k_vfs'],
          edges: ['e-app-vma', 'e-vma-vfs'],
          badges: [],
          symbols: ['mmap()', 'vm_area_struct'],
        },
        {
          title: '2. *p 첫 접근 -> Page Fault (PTE=0)',
          detail: '아직 PTE가 비어 있으므로 Page Fault 트랩이 발생해 커널 Fault 핸들러가 실행됩니다.',
          nodes: ['u_app', 'k_pt', 'k_fault'],
          edges: ['e-vma-pt', 'e-pt-fault'],
          badges: [],
          symbols: ['do_page_fault()', 'Present=0'],
        },
        {
          title: '3. Major Fault 시 하위 스택 통해 Page Cache 적재',
          detail: 'Page Cache에 없으면 Fault 핸들러가 FS -> DM -> blk-mq -> NVMe 드라이버 -> DMA 경로로 페이지를 DRAM에 올려옵니다.',
          nodes: ['k_fault', 'k_fs_local', 'k_dm', 'k_bio', 'k_blkmq', 'k_nvme_drv', 'hw_dma', 'hw_ssd', 'k_pcache'],
          edges: ['e-fault-fs', 'e-fs-dm', 'e-dm-bio', 'e-mq-nvme', 'e-drv-dma', 'e-dma-ssd', 'e-pc-fs'],
          badges: [],
          symbols: ['filemap_fault()', 'Major Fault'],
        },
        {
          title: '4. Page Table(PTE) <-> Page Cache 직접 매핑',
          detail: 'CPU 복사 없이 PTE가 Page Cache의 물리 프레임(PFN)을 그대로 가리킵니다.',
          nodes: ['k_pt', 'k_pcache'],
          edges: ['e-pt-pc'],
          badges: ['b-pte'],
          symbols: ['set_pte_at()', 'Zero Copy'],
        },
        {
          title: '5. 재접근 시 TLB Hit(~1ns) -> DRAM 직행',
          detail: '이후 *p 읽기는 시스템 콜 없이 CPU MMU/TLB를 거쳐 물리 DRAM을 바로 읽습니다.',
          nodes: ['u_app', 'hw_tlb', 'hw_dram'],
          edges: ['e-va-tlb', 'e-tlb-dram'],
          badges: ['b-tlb'],
          symbols: ['TLB Hit', 'No Syscall'],
        },
      ],
      write: [
        {
          title: '1. *p 직접 쓰기 (TLB / Page Table 경유)',
          detail: 'write() 대신 일반 메모리 store 명령으로 씁니다. TLB Hit면 즉시 접근하며, 첫 쓰기 시 Write Fault가 발생합니다.',
          nodes: ['u_app', 'hw_tlb', 'k_pt'],
          edges: ['e-va-tlb', 'e-pt-tlb'],
          badges: ['b-tlb'],
          symbols: ['store *p', 'Write Fault'],
        },
        {
          title: '2. Page Cache 프레임 직접 수정 & Dirty 표시',
          detail: 'PTE가 연결된 Page Cache 프레임이 곧바로 수정되고 Dirty 표시가 켜집니다.',
          nodes: ['k_pt', 'k_pcache', 'hw_dram'],
          edges: ['e-pt-pc'],
          badges: ['b-pte', 'b-dirty'],
          symbols: ['PTE Dirty Bit', 'No memcpy'],
        },
        {
          title: '3. 비동기 Writeback 또는 msync()',
          detail: 'Flusher 스레드나 msync()가 Dirty 페이지를 FS -> DM -> blk-mq -> NVMe SSD로 기록합니다.',
          nodes: ['k_pcache', 'k_fs_local', 'k_dm', 'k_bio', 'k_blkmq', 'k_nvme_drv', 'hw_dma', 'hw_ssd'],
          edges: ['e-pc-fs', 'e-fs-dm', 'e-dm-bio', 'e-mq-nvme', 'e-drv-dma', 'e-dma-ssd'],
          badges: [],
          symbols: ['msync()', 'bdi_writeback'],
        },
      ],
    },
    iouring: {
      read: [
        {
          title: '1. 공유 SQ 링에 O_DIRECT 읽기 SQE 배치 적재',
          detail: '유저 앱이 mmap으로 공유된 SQ 링에 수십 개의 요청을 시스템 콜 없이 채웁니다.',
          nodes: ['u_app', 'u_uring'],
          edges: [],
          badges: [],
          symbols: ['SQE', 'mmap Ring'],
        },
        {
          title: '2. io_uring_enter() 1회 제출 + Page Cache 우회',
          detail: 'O_DIRECT 조합으로 Page Cache를 건너뛰고 GUP(또는 Registered Buffers)로 바로 FS/Block 계층에 병렬 제출합니다.',
          nodes: ['u_uring', 'k_vfs', 'k_gup', 'k_pcache', 'k_fs_local'],
          edges: ['e-uring-vfs', 'e-vfs-gup', 'e-gup-fs'],
          badges: ['b-bypass-pc'],
          symbols: ['io_uring_enter()', 'SQPOLL', 'IORING_REGISTER_BUFFERS'],
        },
        {
          title: '3. blk-mq 병렬 제출 -> NVMe 큐 깊이 극대화',
          detail: '여러 BIO가 blk-mq 멀티큐를 통해 NVMe 하드웨어 SQ에 동시에 쌓입니다.',
          nodes: ['k_fs_local', 'k_bio', 'k_sched', 'k_blkmq', 'k_nvme_drv', 'hw_dma', 'hw_ssd'],
          edges: ['e-fs-dm', 'e-dm-bio', 'e-bio-sched', 'e-sched-mq', 'e-mq-nvme', 'e-drv-dma', 'e-dma-ssd'],
          badges: [],
          symbols: ['High QD', 'blk-mq'],
        },
        {
          title: '4. 병렬 Direct DMA -> 공유 CQ 무Syscall 회수',
          detail: 'NVMe에서 유저 버퍼로 DMA가 끝나면 공유 CQ에 CQE가 쌓이고 앱은 시스템 콜 없이 바로 회수합니다.',
          nodes: ['hw_ssd', 'hw_dma', 'u_uring', 'u_app'],
          edges: ['e-dma-ssd', 'e-direct-dma'],
          badges: ['b-dma'],
          symbols: ['CQE', 'Direct DMA'],
        },
      ],
      write: [
        {
          title: '1. 공유 SQ에 쓰기 SQE 배치 적재',
          detail: '정렬된 버퍼와 여러 쓰기 요청(SQE)을 시스템 콜 없이 SQ에 적재합니다.',
          nodes: ['u_app', 'u_uring', 'k_vfs'],
          edges: ['e-uring-vfs'],
          badges: [],
          symbols: ['io_uring_prep_write()', 'SQE'],
        },
        {
          title: '2. Page Cache 우회 + blk-mq 병렬 제출',
          detail: 'O_DIRECT로 Dirty 버퍼를 생략하고 Fixed/Pinned 버퍼를 그대로 FS와 blk-mq에 넘깁니다.',
          nodes: ['k_gup', 'k_pcache', 'k_fs_local', 'k_bio', 'k_blkmq', 'k_nvme_drv'],
          edges: ['e-vfs-gup', 'e-gup-fs', 'e-mq-nvme'],
          badges: ['b-bypass-pc'],
          symbols: ['O_DIRECT', 'blk-mq'],
        },
        {
          title: '3. 병렬 Direct DMA 쓰기 + CQE 회수',
          detail: '높은 큐 깊이로 NVMe에 기록한 뒤 CQ에서 완료를 확인합니다(필요 시 IORING_OP_FSYNC 연결).',
          nodes: ['u_uring', 'hw_dma', 'hw_ssd'],
          edges: ['e-direct-dma', 'e-dma-ssd'],
          badges: ['b-dma'],
          symbols: ['Direct DMA', 'IORING_OP_FSYNC'],
        },
      ],
    },
    raw: {
      read: [
        {
          title: '1. /dev/nvme0n1 Raw Block 장치 열기(O_DIRECT)',
          detail: '파일시스템 경로 대신 블록 디바이스 노드를 직접 엽니다.',
          nodes: ['u_odirect', 'k_vfs'],
          edges: ['e-odir-vfs'],
          badges: [],
          symbols: ['/dev/nvme0n1', 'O_DIRECT'],
        },
        {
          title: '2. Page Cache와 파일시스템 모두 우회',
          detail: 'FS Extent 조회 없이 장치 오프셋이 곧장 디스크 LBA가 됩니다. (주의: O_DIRECT 없이 열면 Page Cache는 사용됨)',
          nodes: ['k_vfs', 'k_raw', 'k_pcache', 'k_fs_local'],
          edges: ['e-vfs-raw'],
          badges: ['b-bypass-fs'],
          symbols: ['bdev_read_iter()', 'No FS Extent'],
        },
        {
          title: '3. DM/RAID -> blk-mq -> NVMe -> Direct DMA',
          detail: '하위 블록 계층과 드라이버를 거쳐 NVMe SSD에서 유저 버퍼로 직접 전송됩니다.',
          nodes: ['k_raw', 'k_dm', 'k_bio', 'k_sched', 'k_blkmq', 'k_nvme_drv', 'hw_dma', 'hw_ssd'],
          edges: ['e-raw-dm', 'e-dm-bio', 'e-bio-sched', 'e-sched-mq', 'e-mq-nvme', 'e-drv-dma', 'e-dma-ssd'],
          badges: ['b-dma'],
          symbols: ['LBA', 'blk-mq', 'Direct DMA'],
        },
      ],
      write: [
        {
          title: '1. Raw Block Device 직접 쓰기 호출',
          detail: 'FS 저널링이나 파일 크기 갱신 락 없이 블록 장치에 직접 씁니다.',
          nodes: ['u_odirect', 'k_vfs', 'k_raw'],
          edges: ['e-odir-vfs', 'e-vfs-raw'],
          badges: ['b-bypass-fs'],
          symbols: ['bdev_write_iter()', '/dev/nvme0n1'],
        },
        {
          title: '2. DM/RAID -> blk-mq -> NVMe -> SSD 기록',
          detail: '장치 오프셋을 그대로 LBA로 삼아 DMA 쓰기를 완료합니다. 크래시 복구는 앱이 직접 책임집니다.',
          nodes: ['k_raw', 'k_dm', 'k_bio', 'k_blkmq', 'k_nvme_drv', 'hw_dma', 'hw_ssd'],
          edges: ['e-raw-dm', 'e-dm-bio', 'e-mq-nvme', 'e-drv-dma', 'e-dma-ssd'],
          badges: ['b-dma'],
          symbols: ['Direct DMA', 'App-managed layout'],
        },
      ],
    },
    spdk: {
      read: [
        {
          title: '1. SPDK 유저 드라이버 + Hugepage 버퍼 준비',
          detail: 'VFIO로 장치를 커널에서 분리하고 유저 공간에 고정 DMA 버퍼와 NVMe 큐(SQ/CQ)를 직접 배치합니다.',
          nodes: ['u_app', 'u_spdk'],
          edges: ['e-app-spdk'],
          badges: [],
          symbols: ['VFIO', 'Hugepages'],
        },
        {
          title: '2. 커널 공간 전체 우회 -> Doorbell 직접 링',
          detail: 'VFS, Page Cache, FS, DM, blk-mq, 커널 드라이버를 전부 건너뛰고 PCIe MMIO Doorbell에 직접 기록합니다.',
          nodes: ['u_spdk', 'hw_dma', 'hw_ssd'],
          edges: ['e-spdk-lane', 'e-dma-ssd'],
          badges: ['b-bypass-k'],
          symbols: ['Kernel Bypass', 'MMIO Doorbell'],
        },
        {
          title: '3. Direct DMA + 무인터럽트 유저 폴링',
          detail: '전담 CPU 코어가 CQ를 계속 폴링해 마이크로초(us) 수준 초저지연으로 읽기를 완료합니다.',
          nodes: ['hw_ssd', 'hw_dma', 'u_spdk', 'u_app'],
          edges: ['e-spdk-lane', 'e-dma-ssd', 'e-app-spdk'],
          badges: ['b-dma'],
          symbols: ['Busy Polling', 'Zero Interrupt'],
        },
      ],
      write: [
        {
          title: '1. 유저 공간 SQ에 WRITE 명령 직접 작성',
          detail: '시스템 콜 없이 Hugepage 버퍼 주소와 LBA를 하드웨어 SQ에 바로 적습니다.',
          nodes: ['u_app', 'u_spdk'],
          edges: ['e-app-spdk'],
          badges: [],
          symbols: ['spdk_nvme_ns_cmd_write()'],
        },
        {
          title: '2. Kernel Bypass로 PCIe/IOMMU/NVMe 직행',
          detail: '커널 전체를 우회해 DMA 쓰기를 시작하고, 캐시 플러시가 필요하면 NVMe FLUSH를 직접 보냅니다.',
          nodes: ['u_spdk', 'hw_dma', 'hw_ssd'],
          edges: ['e-spdk-lane', 'e-dma-ssd'],
          badges: ['b-bypass-k', 'b-dma'],
          symbols: ['Kernel Bypass', 'NVMe FLUSH'],
        },
      ],
    },
  };
})(window.LinuxIOStudy);

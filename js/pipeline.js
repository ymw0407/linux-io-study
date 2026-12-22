window.LinuxIOStudy = window.LinuxIOStudy || {};

(function (S) {
  S.renderMasterSVG = function () {
    return (
      '<svg viewBox="0 0 980 650" role="img" aria-label="Linux Storage I/O Stack 전체 구조 다이어그램">' +
      '<defs>' +
      '<marker id="st-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--ok)" /></marker>' +
      '<marker id="st-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--warn)" /></marker>' +
      '<marker id="st-err" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--err)" /></marker>' +
      '<marker id="st-mem" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--axis-mem)" /></marker>' +
      '<marker id="st-pri" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--primary)" /></marker>' +
      '<marker id="st-mut" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--border-strong)" /></marker>' +
      '</defs>' +

      /* =================== ZONE BACKGROUNDS =================== */
      '<rect x="100" y="8" width="872" height="72" rx="10" fill="var(--card)" stroke="var(--border)" stroke-width="1.1" />' +
      '<rect x="100" y="104" width="872" height="416" rx="10" fill="var(--surface)" stroke="var(--border)" stroke-width="1.1" />' +
      '<rect x="100" y="528" width="872" height="116" rx="10" fill="var(--card)" stroke="var(--border)" stroke-width="1.1" />' +

      /* Syscall Boundary Line (clean label in left rail, zero overlap!) */
      '<line x1="10" y1="92" x2="972" y2="92" stroke="var(--border-strong)" stroke-width="1.3" stroke-dasharray="6 4" />' +
      '<text x="51" y="96" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text-muted)">SYSCALL</text>' +

      /* =================== LEFT STRATUM RAIL =================== */
      '<rect x="10" y="20" width="82" height="52" rx="7" fill="var(--primary-soft)" stroke="var(--border)" />' +
      '<text x="51" y="43" text-anchor="middle" font-size="12" font-weight="800" fill="var(--primary)">USER</text>' +
      '<text x="51" y="60" text-anchor="middle" font-size="12" fill="var(--text-muted)">L1 API</text>' +

      '<rect x="10" y="114" width="82" height="50" rx="7" fill="var(--axis-io-soft)" stroke="var(--border)" />' +
      '<text x="51" y="136" text-anchor="middle" font-size="12" font-weight="800" fill="var(--axis-io)">VFS</text>' +
      '<text x="51" y="153" text-anchor="middle" font-size="12" fill="var(--text-muted)">L2 객체</text>' +

      '<rect x="10" y="186" width="82" height="58" rx="7" fill="var(--axis-mem-soft)" stroke="var(--border)" />' +
      '<text x="51" y="211" text-anchor="middle" font-size="12" font-weight="800" fill="var(--axis-mem)">CACHE</text>' +
      '<text x="51" y="229" text-anchor="middle" font-size="12" fill="var(--text-muted)">L3 DRAM</text>' +

      '<rect x="10" y="266" width="82" height="54" rx="7" fill="var(--axis-io-soft)" stroke="var(--border)" />' +
      '<text x="51" y="289" text-anchor="middle" font-size="12" font-weight="800" fill="var(--axis-io)">FILE SYS</text>' +
      '<text x="51" y="307" text-anchor="middle" font-size="12" fill="var(--text-muted)">L4 FS</text>' +

      '<rect x="10" y="338" width="82" height="40" rx="7" fill="var(--surface)" stroke="var(--border)" />' +
      '<text x="51" y="362" text-anchor="middle" font-size="12" font-weight="800" fill="var(--text-muted)">VOLUME</text>' +

      '<rect x="10" y="396" width="82" height="58" rx="7" fill="var(--info-soft)" stroke="var(--border)" />' +
      '<text x="51" y="421" text-anchor="middle" font-size="12" font-weight="800" fill="var(--info)">BLOCK</text>' +
      '<text x="51" y="439" text-anchor="middle" font-size="12" fill="var(--text-muted)">blk-mq</text>' +

      '<rect x="10" y="470" width="82" height="42" rx="7" fill="var(--ok-soft)" stroke="var(--border)" />' +
      '<text x="51" y="495" text-anchor="middle" font-size="12" font-weight="800" fill="var(--ok)">DRIVER</text>' +

      '<rect x="10" y="538" width="82" height="98" rx="7" fill="var(--card)" stroke="var(--border-strong)" />' +
      '<text x="51" y="582" text-anchor="middle" font-size="12" font-weight="800" fill="var(--text)">HW</text>' +
      '<text x="51" y="601" text-anchor="middle" font-size="12" fill="var(--text-muted)">L5~L6</text>' +

      /* Subtle SPDK Isolated Express Lane Frame */
      '<rect x="852" y="114" width="116" height="398" rx="8" fill="var(--card)" fill-opacity="0.45" stroke="var(--border-strong)" stroke-width="1.2" stroke-dasharray="5 4" />' +
      '<text x="910" y="294" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--text-muted)">SPDK</text>' +
      '<text x="910" y="314" text-anchor="middle" font-size="12" fill="var(--text-muted)">Kernel</text>' +
      '<text x="910" y="331" text-anchor="middle" font-size="12" fill="var(--text-muted)">Bypass</text>' +
      '<text x="910" y="352" text-anchor="middle" font-size="12" fill="var(--text-muted)">(VFIO)</text>' +

      /* Multi-Queue Block Layer outer frame */
      '<rect x="328" y="396" width="504" height="58" rx="8" fill="var(--card)" fill-opacity="0.55" stroke="var(--info)" stroke-width="1.15" stroke-dasharray="5 3" />' +
      '<text x="338" y="411" font-size="12" font-weight="700" fill="var(--info)">Multi-Queue Block Layer (blk-mq)</text>' +

      /* =================== STATIC STRUCTURAL EDGES (IN GAPS ONLY) =================== */
      '<path class="svg-edge svg-edge-struct" data-edge="e-app-vma" d="M 202 72 L 202 112" fill="none" stroke="var(--axis-mem)" stroke-width="1.8" marker-end="url(#st-mem)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-posix-vfs" d="M 406 72 L 406 112" fill="none" stroke="var(--primary)" stroke-width="1.8" marker-end="url(#st-pri)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-odir-vfs" d="M 574 72 L 574 112" fill="none" stroke="var(--ok)" stroke-width="1.8" marker-end="url(#st-ok)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-uring-vfs" d="M 748 72 L 748 112" fill="none" stroke="var(--info)" stroke-width="1.8" marker-end="url(#st-pri)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-vma-vfs" d="M 296 139 L 326 139" fill="none" stroke="var(--axis-mem)" stroke-width="1.8" marker-start="url(#st-mem)" marker-end="url(#st-mem)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-vma-pt" d="M 202 164 L 202 184" fill="none" stroke="var(--axis-mem)" stroke-width="1.8" marker-end="url(#st-mem)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-pt-fault" d="M 202 244 L 202 264" fill="none" stroke="var(--err)" stroke-width="1.8" marker-end="url(#st-err)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-pt-pc" d="M 296 215 L 326 215" fill="none" stroke="var(--ok)" stroke-width="2.2" marker-start="url(#st-ok)" marker-end="url(#st-ok)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-fault-fs" d="M 296 293 L 326 293" fill="none" stroke="var(--warn)" stroke-width="1.8" marker-end="url(#st-warn)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-vfs-pc" d="M 489 164 L 489 184" fill="none" stroke="var(--warn)" stroke-width="2" marker-start="url(#st-warn)" marker-end="url(#st-warn)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-vfs-gup" d="M 749 164 L 749 184" fill="none" stroke="var(--ok)" stroke-width="2" marker-end="url(#st-ok)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-pc-fs" d="M 444 244 L 444 264" fill="none" stroke="var(--warn)" stroke-width="2" marker-start="url(#st-warn)" marker-end="url(#st-warn)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-fs-dm" d="M 444 320 L 444 336" fill="none" stroke="var(--warn)" stroke-width="1.9" marker-start="url(#st-warn)" marker-end="url(#st-warn)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-raw-dm" d="M 786 320 L 786 336" fill="none" stroke="var(--info)" stroke-width="1.9" marker-end="url(#st-pri)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-dm-bio" d="M 406 378 L 406 414" fill="none" stroke="var(--warn)" stroke-width="1.9" marker-end="url(#st-warn)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-bio-sched" d="M 476 432 L 488 432" fill="none" stroke="var(--info)" stroke-width="1.9" marker-end="url(#st-pri)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-sched-mq" d="M 676 432 L 688 432" fill="none" stroke="var(--info)" stroke-width="1.9" marker-end="url(#st-pri)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-drv-dma" d="M 440 512 L 440 536" fill="none" stroke="var(--ok)" stroke-width="2.2" marker-start="url(#st-ok)" marker-end="url(#st-ok)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-tlb-dram" d="M 202 584 L 202 592" fill="none" stroke="var(--ok)" stroke-width="2.2" marker-start="url(#st-ok)" marker-end="url(#st-ok)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-dma-dram" d="M 375 584 L 375 592" fill="none" stroke="var(--ok)" stroke-width="2.2" marker-start="url(#st-ok)" marker-end="url(#st-ok)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-dma-ssd" d="M 703 584 L 703 592" fill="none" stroke="var(--warn)" stroke-width="2.2" marker-start="url(#st-warn)" marker-end="url(#st-warn)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-mq-nvme" d="M 757 448 L 757 462 L 440 462 L 440 468" fill="none" stroke="var(--ok)" stroke-width="1.9" marker-end="url(#st-ok)" />' +
      '<path class="svg-edge svg-edge-struct" data-edge="e-gup-fs" d="M 749 244 L 749 257 L 480 257 L 480 264" fill="none" stroke="var(--ok)" stroke-width="1.9" marker-end="url(#st-ok)" />' +

      /* =================== MODE-SPECIFIC OVERLAY EDGES (ZERO BOX INTERSECTIONS!) =================== */
      /* Left corridor x=100: App VA -> TLB */
      '<path class="svg-edge svg-edge-overlay" data-edge="e-va-tlb-route" d="M 108 46 L 100 46 L 100 561 L 106 561" fill="none" stroke="var(--ok)" stroke-width="2.8" stroke-linejoin="round" marker-end="url(#st-ok)" />' +
      /* Center gap x=304: Page Table -> TLB */
      '<path class="svg-edge svg-edge-overlay" data-edge="e-pt-tlb-route" d="M 296 226 L 304 226 L 304 561 L 298 561" fill="none" stroke="var(--axis-mem)" stroke-width="2.5" stroke-linejoin="round" marker-end="url(#st-mem)" />' +
      /* Inter-row gap y=252: Page Table -> GUP (NEVER touches Page Cache!) */
      '<path class="svg-edge svg-edge-overlay" data-edge="e-pt-gup-route" d="M 224 244 L 224 252 L 732 252 L 732 246" fill="none" stroke="var(--axis-mem)" stroke-width="2.6" stroke-linejoin="round" marker-end="url(#st-mem)" />' +
      /* Center corridor x=312: Page Cache <-> POSIX User Buffer (CPU copy) */
      '<path class="svg-edge svg-edge-overlay" data-edge="e-cpu-copy" d="M 328 205 L 312 205 L 312 77 L 406 77 L 406 74" fill="none" stroke="var(--err)" stroke-width="2.9" stroke-linejoin="round" marker-start="url(#st-err)" marker-end="url(#st-err)" />' +
      /* Right corridor x=838: VFS -> Raw Dev */
      '<path class="svg-edge svg-edge-overlay" data-edge="e-vfs-raw-route" d="M 832 139 L 838 139 L 838 293 L 834 293" fill="none" stroke="var(--info)" stroke-width="2.6" stroke-linejoin="round" marker-end="url(#st-pri)" />' +
      /* Right corridor x=842: Hardware DMA <-> O_DIRECT User Buffer */
      '<path class="svg-edge svg-edge-overlay" data-edge="e-direct-dma" d="M 842 538 L 842 77 L 574 77 L 574 74" fill="none" stroke="var(--ok)" stroke-width="3" stroke-linejoin="round" marker-start="url(#st-ok)" marker-end="url(#st-ok)" />' +
      /* Right corridor x=842: Hardware DMA <-> io_uring User Buffer */
      '<path class="svg-edge svg-edge-overlay" data-edge="e-uring-dma" d="M 842 538 L 842 77 L 748 77 L 748 74" fill="none" stroke="var(--ok)" stroke-width="3" stroke-linejoin="round" marker-start="url(#st-ok)" marker-end="url(#st-ok)" />' +
      /* Isolated SPDK Express Lane x=910 */
      '<path class="svg-edge svg-edge-overlay" data-edge="e-spdk-lane" d="M 910 72 L 910 536" fill="none" stroke="var(--ok)" stroke-width="3.6" marker-start="url(#st-ok)" marker-end="url(#st-ok)" />' +

      /* =================== CLICKABLE NODES =================== */
      /* Row 1: USER SPACE */
      '<g class="svg-node is-clickable" data-node="u_app" data-concept="mmap">' +
      '<rect class="node-box" x="108" y="20" width="188" height="52" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.5" />' +
      '<text x="202" y="42" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">Application &amp; VA (*p)</text>' +
      '<text class="node-sub" x="202" y="60" text-anchor="middle" font-size="12" fill="var(--text-muted)">mmap() · 유저 버퍼</text></g>' +

      '<g class="svg-node is-clickable" data-node="u_posix" data-concept="buffered-io">' +
      '<rect class="node-box" x="328" y="20" width="156" height="52" rx="8" fill="var(--card)" stroke="var(--primary)" stroke-width="1.5" />' +
      '<text x="406" y="42" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">read() / write()</text>' +
      '<text class="node-sub" x="406" y="60" text-anchor="middle" font-size="12" fill="var(--text-muted)">Buffered I/O</text></g>' +

      '<g class="svg-node is-clickable" data-node="u_odirect" data-concept="o-direct">' +
      '<rect class="node-box" x="496" y="20" width="156" height="52" rx="8" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.5" />' +
      '<text x="574" y="42" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">O_DIRECT</text>' +
      '<text class="node-sub" x="574" y="60" text-anchor="middle" font-size="12" fill="var(--text-muted)">Page Cache 우회</text></g>' +

      '<g class="svg-node is-clickable" data-node="u_uring" data-concept="io-uring">' +
      '<rect class="node-box" x="664" y="20" width="168" height="52" rx="8" fill="var(--info-soft)" stroke="var(--info)" stroke-width="1.5" />' +
      '<text x="748" y="42" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">io_uring</text>' +
      '<text class="node-sub" x="748" y="60" text-anchor="middle" font-size="12" fill="var(--text-muted)">공유 SQ/CQ 링</text></g>' +

      '<g class="svg-node is-clickable" data-node="u_spdk" data-concept="spdk">' +
      '<rect class="node-box" x="852" y="20" width="116" height="52" rx="8" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.5" />' +
      '<text x="910" y="42" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">SPDK</text>' +
      '<text class="node-sub" x="910" y="60" text-anchor="middle" font-size="12" fill="var(--text-muted)">User Drv</text></g>' +

      /* Row 2A: VMA & VFS */
      '<g class="svg-node is-clickable" data-node="k_vma" data-concept="vma">' +
      '<rect class="node-box" x="108" y="114" width="188" height="50" rx="8" fill="var(--card)" stroke="var(--axis-mem)" stroke-width="1.4" />' +
      '<text x="202" y="136" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">VMA (vm_area_struct)</text>' +
      '<text class="node-sub" x="202" y="154" text-anchor="middle" font-size="12" fill="var(--text-muted)">가상 주소 구간 장부</text></g>' +

      '<g class="svg-node is-clickable" data-node="k_vfs" data-concept="vfs">' +
      '<rect class="node-box" x="328" y="114" width="504" height="50" rx="8" fill="var(--card)" stroke="var(--axis-io)" stroke-width="1.5" />' +
      '<text x="580" y="136" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text)">Virtual File System (VFS)</text>' +
      '<text class="node-sub" x="580" y="154" text-anchor="middle" font-size="12" fill="var(--text-muted)">struct file (O_DIRECT) · inode · dentry (dcache / icache)</text></g>' +

      /* Row 2B: Page Table, Page Cache, GUP */
      '<g class="svg-node is-clickable" data-node="k_pt" data-concept="page-table">' +
      '<rect class="node-box" x="108" y="186" width="188" height="58" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.6" />' +
      '<text x="202" y="211" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">Page Table (PTE)</text>' +
      '<text class="node-sub" x="202" y="230" text-anchor="middle" font-size="12" fill="var(--text-muted)">VPN -&gt; PFN · 권한/Dirty</text></g>' +

      '<g class="svg-node is-clickable" data-node="k_pcache" data-concept="page-cache">' +
      '<rect class="node-box" x="328" y="186" width="322" height="58" rx="8" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="1.7" />' +
      '<text x="489" y="211" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text)">OS Page Cache / Buffer Cache</text>' +
      '<text class="node-sub" x="489" y="230" text-anchor="middle" font-size="12" fill="var(--text-muted)">XArray · Clean/Dirty Folio · Read-Ahead</text>' +
      '<g class="svg-badge is-hidden-badge" data-badge="b-bypass-pc">' +
      '<rect x="404" y="218" width="170" height="21" rx="10.5" fill="var(--err)" />' +
      '<text x="489" y="233" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">BYPASS (우회·미사용)</text></g>' +
      '<g class="svg-badge is-hidden-badge" data-badge="b-dirty">' +
      '<rect x="424" y="218" width="130" height="21" rx="10.5" fill="var(--warn)" />' +
      '<text x="489" y="233" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Dirty 표시됨</text></g>' +
      '</g>' +

      '<g class="svg-node is-clickable" data-node="k_gup" data-concept="page-fault-gup">' +
      '<rect class="node-box" x="666" y="186" width="166" height="58" rx="8" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.5" />' +
      '<text x="749" y="211" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">Direct I/O · GUP Pin</text>' +
      '<text class="node-sub" x="749" y="230" text-anchor="middle" font-size="12" fill="var(--text-muted)">PFN 고정 (DMA 보호)</text></g>' +

      /* Row 2C: Fault, Disk FS, Other FS, Raw */
      '<g class="svg-node is-clickable" data-node="k_fault" data-concept="page-fault-gup">' +
      '<rect class="node-box" x="108" y="266" width="188" height="54" rx="8" fill="var(--card)" stroke="var(--border-strong)" stroke-width="1.4" />' +
      '<text x="202" y="289" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">Page Fault &amp; kswapd</text>' +
      '<text class="node-sub" x="202" y="308" text-anchor="middle" font-size="12" fill="var(--text-muted)">Minor / Major · 회수</text></g>' +

      '<g class="svg-node is-clickable" data-node="k_fs_local" data-concept="fs-local">' +
      '<rect class="node-box" x="328" y="266" width="232" height="54" rx="8" fill="var(--card)" stroke="var(--axis-io)" stroke-width="1.5" />' +
      '<text x="444" y="289" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">Disk File Systems</text>' +
      '<text class="node-sub" x="444" y="308" text-anchor="middle" font-size="12" fill="var(--text-muted)">ext4 · XFS · Btrfs · F2FS</text>' +
      '<g class="svg-badge is-hidden-badge" data-badge="b-bypass-fs">' +
      '<rect x="372" y="295" width="144" height="21" rx="10.5" fill="var(--err)" />' +
      '<text x="444" y="310" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">FS 우회 (Raw)</text></g>' +
      '</g>' +

      '<g class="svg-node is-clickable" data-node="k_fs_other" data-concept="fs-other">' +
      '<rect class="node-box" x="572" y="266" width="156" height="54" rx="8" fill="var(--card)" stroke="var(--border-strong)" stroke-width="1.4" />' +
      '<text x="650" y="289" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">FUSE·Overlay·NFS</text>' +
      '<text class="node-sub" x="650" y="308" text-anchor="middle" font-size="12" fill="var(--text-muted)">스택 · 네트워크 FS</text></g>' +

      '<g class="svg-node is-clickable" data-node="k_raw" data-concept="raw-block">' +
      '<rect class="node-box" x="740" y="266" width="92" height="54" rx="8" fill="var(--info-soft)" stroke="var(--info)" stroke-width="1.4" />' +
      '<text x="786" y="289" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">Raw Dev</text>' +
      '<text class="node-sub" x="786" y="308" text-anchor="middle" font-size="12" fill="var(--text-muted)">/dev/nvme</text></g>' +

      /* Row 2D: DM / RAID */
      '<g class="svg-node is-clickable" data-node="k_dm" data-concept="device-mapper">' +
      '<rect class="node-box" x="328" y="338" width="504" height="40" rx="8" fill="var(--card)" stroke="var(--border-strong)" stroke-width="1.4" />' +
      '<text x="580" y="363" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">Device Mapper (LVM · dm-crypt · dm-thin)  |  MD RAID  [선택 계층]</text></g>' +

      /* Row 2E: blk-mq sub-components */
      '<g class="svg-node is-clickable" data-node="k_bio" data-concept="bio">' +
      '<rect class="node-box" x="336" y="416" width="140" height="32" rx="6" fill="var(--info-soft)" stroke="var(--info)" stroke-width="1.4" />' +
      '<text x="406" y="437" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">BIO (struct bio)</text></g>' +

      '<g class="svg-node is-clickable" data-node="k_sched" data-concept="io-scheduler">' +
      '<rect class="node-box" x="490" y="416" width="186" height="32" rx="6" fill="var(--card)" stroke="var(--info)" stroke-width="1.4" />' +
      '<text x="583" y="437" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">Sched: none/mq-dl/BFQ</text></g>' +

      '<g class="svg-node is-clickable" data-node="k_blkmq" data-concept="blk-mq">' +
      '<rect class="node-box" x="690" y="416" width="134" height="32" rx="6" fill="var(--info-soft)" stroke="var(--info)" stroke-width="1.4" />' +
      '<text x="757" y="437" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">SW / HW Queues</text></g>' +

      /* Row 2F: Drivers */
      '<g class="svg-node is-clickable" data-node="k_nvme_drv" data-concept="nvme-driver">' +
      '<rect class="node-box" x="328" y="470" width="224" height="42" rx="8" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.5" />' +
      '<text x="440" y="496" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">NVMe Driver (pci·tcp·rdma)</text></g>' +

      '<g class="svg-node is-clickable" data-node="k_other_drv" data-concept="other-drivers">' +
      '<rect class="node-box" x="564" y="470" width="268" height="42" rx="8" fill="var(--card)" stroke="var(--border-strong)" stroke-width="1.4" />' +
      '<text x="698" y="496" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">SCSI (sd) · AHCI · virtio-blk</text></g>' +

      /* Row 3A & 3B: HARDWARE */
      '<g class="svg-node is-clickable" data-node="hw_tlb" data-concept="tlb">' +
      '<rect class="node-box" x="108" y="538" width="188" height="46" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.6" />' +
      '<text x="202" y="558" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">MMU · TLB · L1~L3</text>' +
      '<text class="node-sub" x="202" y="575" text-anchor="middle" font-size="12" fill="var(--text-muted)">SRAM (~1ns)</text></g>' +

      '<g class="svg-node is-clickable" data-node="hw_dma" data-concept="dma-iommu">' +
      '<rect class="node-box" x="328" y="538" width="640" height="46" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.6" />' +
      '<text x="648" y="558" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--text)">PCIe Bus  ·  DMA Engine  ·  IOMMU (IOTLB)  ·  MSI-X</text>' +
      '<text class="node-sub" x="648" y="575" text-anchor="middle" font-size="12" fill="var(--text-muted)">Doorbell · IOVA-&gt;PA 주소 변환 및 격리 · CPU 없이 전송</text></g>' +

      '<g class="svg-node is-clickable" data-node="hw_dram" data-concept="dram">' +
      '<rect class="node-box" x="108" y="594" width="314" height="42" rx="8" fill="var(--card)" stroke="var(--primary)" stroke-width="1.5" />' +
      '<text x="265" y="620" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">Physical DRAM (PFN 프레임 · 공존)</text></g>' +

      '<g class="svg-node is-clickable" data-node="hw_ssd" data-concept="nvme-ssd">' +
      '<rect class="node-box" x="438" y="594" width="530" height="42" rx="8" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="1.6" />' +
      '<text x="703" y="620" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--text)">NVMe SSD (SQ/CQ · FTL · 내부 캐시 · NAND) | SATA · HDD</text></g>' +

      /* =================== NON-OVERLAPPING FLOATING BADGES =================== */
      '<g class="svg-badge is-hidden-badge" data-badge="b-copy">' +
      '<rect x="242" y="81" width="140" height="21" rx="10.5" fill="var(--err)" />' +
      '<text x="312" y="96" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">CPU 복사 (memcpy)</text></g>' +

      '<g class="svg-badge is-hidden-badge" data-badge="b-pte">' +
      '<rect x="246" y="182" width="128" height="21" rx="10.5" fill="var(--ok)" />' +
      '<text x="310" y="197" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">PTE 직접 연결</text></g>' +

      '<g class="svg-badge is-hidden-badge" data-badge="b-tlb">' +
      '<rect x="132" y="520" width="140" height="21" rx="10.5" fill="var(--ok)" />' +
      '<text x="202" y="535" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">TLB Hit (~1ns)</text></g>' +

      '<g class="svg-badge is-hidden-badge" data-badge="b-dma">' +
      '<rect x="760" y="518" width="160" height="21" rx="10.5" fill="var(--ok)" />' +
      '<text x="840" y="533" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Direct DMA (복사 0)</text></g>' +

      '<g class="svg-badge is-hidden-badge" data-badge="b-bypass-k">' +
      '<rect x="854" y="218" width="112" height="22" rx="11" fill="var(--err)" />' +
      '<text x="910" y="233" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Kernel Bypass</text></g>' +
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
          bypassNodes: [],
          edges: ['e-posix-vfs'],
          badges: [],
          symbols: ['sys_read()', 'vfs_read()'],
        },
        {
          title: '2. Page Cache 조회 (Miss 시 Disk FS 진입)',
          detail: 'VFS가 Page Cache XArray를 조회합니다. DRAM에 없으면 Cache Miss로 Disk FS(ext4/XFS)에 Extent LBA 조회를 요청합니다.',
          nodes: ['k_vfs', 'k_pcache', 'k_fs_local'],
          bypassNodes: [],
          edges: ['e-vfs-pc', 'e-pc-fs'],
          badges: [],
          symbols: ['filemap_read()', 'Cache Miss'],
        },
        {
          title: '3. DM/RAID -> blk-mq -> NVMe 드라이버',
          detail: 'FS가 만든 BIO가 선택 계층(LVM/dm-crypt/RAID)과 blk-mq(Scheduler, SW/HW 큐)를 거쳐 NVMe 드라이버 SQE로 변환됩니다.',
          nodes: ['k_fs_local', 'k_dm', 'k_bio', 'k_sched', 'k_blkmq', 'k_nvme_drv'],
          bypassNodes: [],
          edges: ['e-fs-dm', 'e-dm-bio', 'e-bio-sched', 'e-sched-mq', 'e-mq-nvme'],
          badges: [],
          symbols: ['submit_bio()', 'blk-mq', 'nvme_queue_rq()'],
        },
        {
          title: '4. 1차 DMA: NVMe SSD -> DRAM (Page Cache)',
          detail: 'Doorbell을 받은 NVMe DMA 엔진이 IOMMU/IOTLB 변환을 거쳐 데이터를 물리 DRAM의 Page Cache 프레임에 채웁니다.',
          nodes: ['k_nvme_drv', 'hw_dma', 'hw_ssd', 'hw_dram'],
          bypassNodes: [],
          edges: ['e-drv-dma', 'e-dma-ssd', 'e-dma-dram'],
          badges: [],
          symbols: ['DMA Engine', 'IOMMU', 'Read-Ahead'],
        },
        {
          title: '5. 2차 CPU 복사: Page Cache -> 유저 버퍼',
          detail: 'CPU가 Page Cache에서 유저 버퍼로 copy_to_user() 복사를 수행합니다. 재읽기 때는 3~4단계를 생략하고 여기서 바로 반환합니다.',
          nodes: ['k_pcache', 'u_posix', 'u_app'],
          bypassNodes: [],
          edges: ['e-cpu-copy'],
          badges: ['b-copy'],
          symbols: ['copy_to_user()', 'Cache Hit 시 여기만 실행'],
        },
      ],
      write: [
        {
          title: '1. POSIX write() -> VFS 진입',
          detail: 'write(fd, buf, len)가 VFS로 들어와 권한과 파일 크기 제한, 쓰기 락을 확인합니다.',
          nodes: ['u_app', 'u_posix', 'k_vfs'],
          bypassNodes: [],
          edges: ['e-posix-vfs'],
          badges: [],
          symbols: ['sys_write()', 'vfs_write()'],
        },
        {
          title: '2. CPU 복사 및 Dirty 표시 후 즉시 반환',
          detail: '유저 버퍼 내용을 Page Cache로 복사(copy_from_user)하고 Dirty로 표시한 뒤 디스크 쓰기 전에 바로 반환합니다.',
          nodes: ['u_posix', 'k_pcache', 'hw_dram'],
          bypassNodes: [],
          edges: ['e-cpu-copy'],
          badges: ['b-copy', 'b-dirty'],
          symbols: ['copy_from_user()', 'folio_mark_dirty()'],
        },
        {
          title: '3. 비동기 Writeback: FS -> DM -> blk-mq',
          detail: '백그라운드 Flusher 또는 fsync() 시점에 Dirty Page들이 BIO로 묶여 FS, DM/RAID, blk-mq를 거쳐 NVMe 드라이버로 내려갑니다.',
          nodes: ['k_pcache', 'k_fs_local', 'k_dm', 'k_bio', 'k_sched', 'k_blkmq', 'k_nvme_drv'],
          bypassNodes: [],
          edges: ['e-pc-fs', 'e-fs-dm', 'e-dm-bio', 'e-bio-sched', 'e-sched-mq', 'e-mq-nvme'],
          badges: ['b-dirty'],
          symbols: ['bdi_writeback', 'fsync()'],
        },
        {
          title: '4. DMA 쓰기: DRAM -> NVMe SSD',
          detail: 'PCIe/DMA/IOMMU를 통해 DRAM에서 NVMe SSD(FTL·내부 캐시·NAND)로 최종 기록됩니다.',
          nodes: ['k_nvme_drv', 'hw_dma', 'hw_dram', 'hw_ssd'],
          bypassNodes: [],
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
          detail: '512B/4KB로 정렬된 버퍼로 read()를 호출합니다. VFS는 struct file의 O_DIRECT 플래그를 확인해 Direct I/O 분기로 넘깁니다.',
          nodes: ['u_app', 'u_odirect', 'k_vfs'],
          bypassNodes: [],
          edges: ['e-odir-vfs'],
          badges: [],
          symbols: ['O_DIRECT', 'IOCB_DIRECT'],
        },
        {
          title: '2. Page Cache 우회 + GUP로 유저 PFN 고정',
          detail: 'OS Page Cache는 완전히 건너뛰고(BYPASS), Page Table에서 유저 버퍼 물리 프레임(PFN)을 찾아 GUP(pin_user_pages)로 DMA 중 고정합니다.',
          nodes: ['k_vfs', 'k_pt', 'k_gup'],
          bypassNodes: ['k_pcache'],
          edges: ['e-vfs-gup', 'e-pt-gup-route'],
          badges: ['b-bypass-pc'],
          symbols: ['pin_user_pages()', 'iomap_dio_rw()'],
        },
        {
          title: '3. 커널 FS · DM · blk-mq · 드라이버 통과',
          detail: 'O_DIRECT는 Kernel Bypass가 아닙니다. 파일시스템 Extent 매핑, DM/RAID, BIO, blk-mq, NVMe 드라이버는 그대로 통과합니다.',
          nodes: ['k_gup', 'k_fs_local', 'k_dm', 'k_bio', 'k_sched', 'k_blkmq', 'k_nvme_drv'],
          bypassNodes: ['k_pcache'],
          edges: ['e-gup-fs', 'e-fs-dm', 'e-dm-bio', 'e-bio-sched', 'e-sched-mq', 'e-mq-nvme'],
          badges: ['b-bypass-pc'],
          symbols: ['Not Kernel Bypass', 'blk-mq'],
        },
        {
          title: '4. 1단계 Direct DMA (NVMe -> 유저 버퍼)',
          detail: 'NVMe가 Page Cache를 거치지 않고 전용 우회 경로로 IOMMU/DMA를 통해 정렬된 유저 버퍼에 직접 데이터를 씁니다(CPU 복사 0회).',
          nodes: ['hw_ssd', 'hw_dma', 'u_odirect'],
          bypassNodes: ['k_pcache'],
          edges: ['e-dma-ssd', 'e-direct-dma'],
          badges: ['b-bypass-pc', 'b-dma'],
          symbols: ['Direct DMA', 'unpin_user_pages()'],
        },
      ],
      write: [
        {
          title: '1. 정렬 버퍼로 O_DIRECT write() 호출',
          detail: 'DMA 완료 전까지 버퍼를 수정하지 않은 채 write()를 호출해 VFS의 Direct I/O 분기로 진입합니다.',
          nodes: ['u_odirect', 'k_vfs', 'k_gup'],
          bypassNodes: [],
          edges: ['e-odir-vfs', 'e-vfs-gup'],
          badges: [],
          symbols: ['O_DIRECT', 'write()'],
        },
        {
          title: '2. Page Cache 우회 + 버퍼 PFN 고정',
          detail: 'Dirty Page를 만들지 않고, 기존 Page Cache에 겹친 페이지가 있으면 먼저 Flush·Invalidate합니다.',
          nodes: ['k_pt', 'k_gup'],
          bypassNodes: ['k_pcache'],
          edges: ['e-pt-gup-route'],
          badges: ['b-bypass-pc'],
          symbols: ['invalidate_inode_pages2()', 'GUP'],
        },
        {
          title: '3. FS · DM · blk-mq · NVMe 드라이버 제출',
          detail: '새 공간 할당이 필요하면 FS 저널과 메타데이터 락이 개입할 수 있으며, BIO가 blk-mq와 NVMe 드라이버로 내려갑니다.',
          nodes: ['k_gup', 'k_fs_local', 'k_dm', 'k_bio', 'k_blkmq', 'k_nvme_drv'],
          bypassNodes: ['k_pcache'],
          edges: ['e-gup-fs', 'e-fs-dm', 'e-dm-bio', 'e-mq-nvme'],
          badges: ['b-bypass-pc'],
          symbols: ['submit_bio()', 'Extent Alloc'],
        },
        {
          title: '4. 1단계 Direct DMA 쓰기 (영속성은 fsync 별도)',
          detail: '유저 버퍼에서 NVMe SSD로 직접 DMA 전송합니다. 메타데이터·SSD 내부 캐시 영속성은 fsync()/O_DSYNC로 별도 보장합니다.',
          nodes: ['u_odirect', 'hw_dma', 'hw_ssd'],
          bypassNodes: ['k_pcache'],
          edges: ['e-direct-dma', 'e-dma-ssd'],
          badges: ['b-bypass-pc', 'b-dma'],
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
          bypassNodes: [],
          edges: ['e-app-vma', 'e-vma-vfs'],
          badges: [],
          symbols: ['mmap()', 'vm_area_struct'],
        },
        {
          title: '2. *p 첫 접근 -> Page Fault (PTE=0)',
          detail: '아직 PTE가 비어 있으므로 Page Fault 트랩이 발생해 커널 Fault 핸들러가 실행됩니다.',
          nodes: ['u_app', 'k_vma', 'k_pt', 'k_fault'],
          bypassNodes: [],
          edges: ['e-app-vma', 'e-vma-pt', 'e-pt-fault'],
          badges: [],
          symbols: ['do_page_fault()', 'Present=0'],
        },
        {
          title: '3. Major Fault 시 하위 스택 통해 Page Cache 적재',
          detail: 'Page Cache에 없으면 Fault 핸들러가 FS -> DM -> blk-mq -> NVMe 드라이버 -> DMA 경로로 페이지를 DRAM에 올려옵니다.',
          nodes: ['k_fault', 'k_fs_local', 'k_dm', 'k_bio', 'k_blkmq', 'k_nvme_drv', 'hw_dma', 'hw_ssd', 'k_pcache'],
          bypassNodes: [],
          edges: ['e-fault-fs', 'e-fs-dm', 'e-dm-bio', 'e-mq-nvme', 'e-drv-dma', 'e-dma-ssd', 'e-pc-fs'],
          badges: [],
          symbols: ['filemap_fault()', 'Major Fault'],
        },
        {
          title: '4. Page Table(PTE) <-> Page Cache 직접 매핑',
          detail: 'CPU 복사 없이 PTE가 Page Cache의 물리 프레임(PFN)을 그대로 가리킵니다.',
          nodes: ['k_pt', 'k_pcache'],
          bypassNodes: [],
          edges: ['e-pt-pc'],
          badges: ['b-pte'],
          symbols: ['set_pte_at()', 'Zero Copy'],
        },
        {
          title: '5. 재접근 시 TLB Hit(~1ns) -> DRAM 직행',
          detail: '이후 *p 읽기는 시스템 콜 없이 CPU MMU/TLB를 거쳐 물리 DRAM을 바로 읽습니다.',
          nodes: ['u_app', 'hw_tlb', 'hw_dram'],
          bypassNodes: [],
          edges: ['e-va-tlb-route', 'e-tlb-dram'],
          badges: ['b-tlb'],
          symbols: ['TLB Hit', 'No Syscall'],
        },
      ],
      write: [
        {
          title: '1. *p 직접 쓰기 (TLB / Page Table 경유)',
          detail: 'write() 대신 일반 메모리 store 명령으로 씁니다. TLB Hit면 즉시 접근하며, 첫 쓰기 시 Write Fault가 발생합니다.',
          nodes: ['u_app', 'hw_tlb', 'k_pt'],
          bypassNodes: [],
          edges: ['e-va-tlb-route', 'e-pt-tlb-route'],
          badges: ['b-tlb'],
          symbols: ['store *p', 'Write Fault'],
        },
        {
          title: '2. Page Cache 프레임 직접 수정 & Dirty 표시',
          detail: 'PTE가 연결된 Page Cache 프레임이 곧바로 수정되고 Dirty 표시가 켜집니다.',
          nodes: ['k_pt', 'k_pcache', 'hw_dram'],
          bypassNodes: [],
          edges: ['e-pt-pc'],
          badges: ['b-pte', 'b-dirty'],
          symbols: ['PTE Dirty Bit', 'No memcpy'],
        },
        {
          title: '3. 비동기 Writeback 또는 msync()',
          detail: 'Flusher 스레드나 msync()가 Dirty 페이지를 FS -> DM -> blk-mq -> NVMe SSD로 기록합니다.',
          nodes: ['k_pcache', 'k_fs_local', 'k_dm', 'k_bio', 'k_blkmq', 'k_nvme_drv', 'hw_dma', 'hw_ssd'],
          bypassNodes: [],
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
          bypassNodes: [],
          edges: [],
          badges: [],
          symbols: ['SQE', 'mmap Ring'],
        },
        {
          title: '2. io_uring_enter() 1회 제출 + Page Cache 우회',
          detail: 'O_DIRECT 조합으로 Page Cache를 건너뛰고 GUP(또는 Registered Buffers)로 바로 FS/Block 계층에 병렬 제출합니다.',
          nodes: ['u_uring', 'k_vfs', 'k_gup', 'k_fs_local'],
          bypassNodes: ['k_pcache'],
          edges: ['e-uring-vfs', 'e-vfs-gup', 'e-gup-fs'],
          badges: ['b-bypass-pc'],
          symbols: ['io_uring_enter()', 'SQPOLL', 'IORING_REGISTER_BUFFERS'],
        },
        {
          title: '3. blk-mq 병렬 제출 -> NVMe 큐 깊이 극대화',
          detail: '여러 BIO가 blk-mq 멀티큐를 통해 NVMe 하드웨어 SQ에 동시에 쌓입니다.',
          nodes: ['k_fs_local', 'k_dm', 'k_bio', 'k_sched', 'k_blkmq', 'k_nvme_drv', 'hw_dma', 'hw_ssd'],
          bypassNodes: ['k_pcache'],
          edges: ['e-fs-dm', 'e-dm-bio', 'e-bio-sched', 'e-sched-mq', 'e-mq-nvme', 'e-drv-dma', 'e-dma-ssd'],
          badges: ['b-bypass-pc'],
          symbols: ['High QD', 'blk-mq'],
        },
        {
          title: '4. 병렬 Direct DMA -> 공유 CQ 무Syscall 회수',
          detail: 'NVMe에서 유저 버퍼로 DMA가 끝나면 공유 CQ에 CQE가 쌓이고 앱은 시스템 콜 없이 바로 회수합니다.',
          nodes: ['hw_ssd', 'hw_dma', 'u_uring'],
          bypassNodes: ['k_pcache'],
          edges: ['e-dma-ssd', 'e-uring-dma'],
          badges: ['b-bypass-pc', 'b-dma'],
          symbols: ['CQE', 'Direct DMA'],
        },
      ],
      write: [
        {
          title: '1. 공유 SQ에 쓰기 SQE 배치 적재',
          detail: '정렬된 버퍼와 여러 쓰기 요청(SQE)을 시스템 콜 없이 SQ에 적재합니다.',
          nodes: ['u_app', 'u_uring', 'k_vfs'],
          bypassNodes: [],
          edges: ['e-uring-vfs'],
          badges: [],
          symbols: ['io_uring_prep_write()', 'SQE'],
        },
        {
          title: '2. Page Cache 우회 + blk-mq 병렬 제출',
          detail: 'O_DIRECT로 Dirty 버퍼를 생략하고 Fixed/Pinned 버퍼를 그대로 FS와 blk-mq에 넘깁니다.',
          nodes: ['k_vfs', 'k_gup', 'k_fs_local', 'k_bio', 'k_blkmq', 'k_nvme_drv'],
          bypassNodes: ['k_pcache'],
          edges: ['e-vfs-gup', 'e-gup-fs', 'e-mq-nvme'],
          badges: ['b-bypass-pc'],
          symbols: ['O_DIRECT', 'blk-mq'],
        },
        {
          title: '3. 병렬 Direct DMA 쓰기 + CQE 회수',
          detail: '높은 큐 깊이로 NVMe에 기록한 뒤 CQ에서 완료를 확인합니다(필요 시 IORING_OP_FSYNC 연결).',
          nodes: ['u_uring', 'hw_dma', 'hw_ssd'],
          bypassNodes: ['k_pcache'],
          edges: ['e-uring-dma', 'e-dma-ssd'],
          badges: ['b-bypass-pc', 'b-dma'],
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
          bypassNodes: [],
          edges: ['e-odir-vfs'],
          badges: [],
          symbols: ['/dev/nvme0n1', 'O_DIRECT'],
        },
        {
          title: '2. Page Cache와 파일시스템 모두 우회',
          detail: 'FS Extent 조회 없이 장치 오프셋이 곧장 디스크 LBA가 됩니다. (주의: O_DIRECT 없이 열면 Page Cache는 사용됨)',
          nodes: ['k_vfs', 'k_raw'],
          bypassNodes: ['k_pcache', 'k_fs_local'],
          edges: ['e-vfs-raw-route'],
          badges: ['b-bypass-pc', 'b-bypass-fs'],
          symbols: ['bdev_read_iter()', 'No FS Extent'],
        },
        {
          title: '3. DM/RAID -> blk-mq -> NVMe -> Direct DMA',
          detail: '하위 블록 계층과 드라이버를 거쳐 NVMe SSD에서 유저 버퍼로 직접 전송됩니다.',
          nodes: ['k_raw', 'k_dm', 'k_bio', 'k_sched', 'k_blkmq', 'k_nvme_drv', 'hw_dma', 'hw_ssd'],
          bypassNodes: ['k_pcache', 'k_fs_local'],
          edges: ['e-raw-dm', 'e-dm-bio', 'e-bio-sched', 'e-sched-mq', 'e-mq-nvme', 'e-drv-dma', 'e-dma-ssd'],
          badges: ['b-bypass-pc', 'b-bypass-fs', 'b-dma'],
          symbols: ['LBA', 'blk-mq', 'Direct DMA'],
        },
      ],
      write: [
        {
          title: '1. Raw Block Device 직접 쓰기 호출',
          detail: 'FS 저널링이나 파일 크기 갱신 락 없이 블록 장치에 직접 씁니다.',
          nodes: ['u_odirect', 'k_vfs', 'k_raw'],
          bypassNodes: ['k_pcache', 'k_fs_local'],
          edges: ['e-odir-vfs', 'e-vfs-raw-route'],
          badges: ['b-bypass-pc', 'b-bypass-fs'],
          symbols: ['bdev_write_iter()', '/dev/nvme0n1'],
        },
        {
          title: '2. DM/RAID -> blk-mq -> NVMe -> SSD 기록',
          detail: '장치 오프셋을 그대로 LBA로 삼아 DMA 쓰기를 완료합니다. 크래시 복구는 앱이 직접 책임집니다.',
          nodes: ['k_raw', 'k_dm', 'k_bio', 'k_blkmq', 'k_nvme_drv', 'hw_dma', 'hw_ssd'],
          bypassNodes: ['k_pcache', 'k_fs_local'],
          edges: ['e-raw-dm', 'e-dm-bio', 'e-mq-nvme', 'e-drv-dma', 'e-dma-ssd'],
          badges: ['b-bypass-pc', 'b-bypass-fs', 'b-dma'],
          symbols: ['Direct DMA', 'App-managed layout'],
        },
      ],
    },
    spdk: {
      read: [
        {
          title: '1. SPDK 유저 드라이버 + Hugepage 버퍼 준비',
          detail: 'VFIO로 장치를 커널에서 분리하고 유저 공간에 고정 DMA 버퍼와 NVMe 큐(SQ/CQ)를 직접 배치합니다.',
          nodes: ['u_spdk'],
          bypassNodes: [],
          edges: [],
          badges: [],
          symbols: ['VFIO', 'Hugepages'],
        },
        {
          title: '2. 커널 공간 전체 우회 -> Doorbell 직접 링',
          detail: 'VFS, Page Cache, FS, DM, blk-mq, 커널 드라이버를 전부 건너뛰고 PCIe MMIO Doorbell에 직접 기록합니다.',
          nodes: ['u_spdk', 'hw_dma', 'hw_ssd'],
          bypassNodes: ['k_vfs', 'k_pcache', 'k_fs_local', 'k_dm', 'k_nvme_drv'],
          edges: ['e-spdk-lane', 'e-dma-ssd'],
          badges: ['b-bypass-k'],
          symbols: ['Kernel Bypass', 'MMIO Doorbell'],
        },
        {
          title: '3. Direct DMA + 무인터럽트 유저 폴링',
          detail: '전담 CPU 코어가 CQ를 계속 폴링해 마이크로초(us) 수준 초저지연으로 읽기를 완료합니다.',
          nodes: ['hw_ssd', 'hw_dma', 'u_spdk'],
          bypassNodes: ['k_vfs', 'k_pcache', 'k_fs_local', 'k_dm', 'k_nvme_drv'],
          edges: ['e-spdk-lane', 'e-dma-ssd'],
          badges: ['b-bypass-k', 'b-dma'],
          symbols: ['Busy Polling', 'Zero Interrupt'],
        },
      ],
      write: [
        {
          title: '1. 유저 공간 SQ에 WRITE 명령 직접 작성',
          detail: '시스템 콜 없이 Hugepage 버퍼 주소와 LBA를 하드웨어 SQ에 바로 적습니다.',
          nodes: ['u_spdk'],
          bypassNodes: [],
          edges: [],
          badges: [],
          symbols: ['spdk_nvme_ns_cmd_write()'],
        },
        {
          title: '2. Kernel Bypass로 PCIe/IOMMU/NVMe 직행',
          detail: '커널 전체를 우회해 DMA 쓰기를 시작하고, 캐시 플러시가 필요하면 NVMe FLUSH를 직접 보냅니다.',
          nodes: ['u_spdk', 'hw_dma', 'hw_ssd'],
          bypassNodes: ['k_vfs', 'k_pcache', 'k_fs_local', 'k_dm', 'k_nvme_drv'],
          edges: ['e-spdk-lane', 'e-dma-ssd'],
          badges: ['b-bypass-k', 'b-dma'],
          symbols: ['Kernel Bypass', 'NVMe FLUSH'],
        },
      ],
    },
  };
})(window.LinuxIOStudy);

window.LinuxIOStudy = window.LinuxIOStudy || {};

(function (S) {
  S.renderMasterSVG = function (mode) {
    var l1IoConcept = 'buffered-io';
    var l1IoTitle = 'read() / write() (기본)';
    var l1IoSub = 'Page Cache 경유 기본 I/O';
    if (mode === 'odirect') {
      l1IoConcept = 'o-direct';
      l1IoTitle = 'read()/write() + O_DIRECT';
      l1IoSub = 'Page Cache 우회 플래그 · 4KB 정렬';
    } else if (mode === 'mmap') {
      l1IoConcept = 'buffered-io';
      l1IoTitle = '명시적 read()/write() (미사용)';
      l1IoSub = 'mmap 모드에서는 *p로 직접 접근';
    } else if (mode === 'iouring') {
      l1IoConcept = 'io-uring';
      l1IoTitle = 'io_uring + O_DIRECT (SQ/CQ)';
      l1IoSub = '공유 링 버퍼 배치 비동기 I/O';
    } else if (mode === 'spdk') {
      l1IoConcept = 'spdk';
      l1IoTitle = 'SPDK 유저 드라이버 (Polling)';
      l1IoSub = 'VFIO 바인딩 · Hugepage 버퍼';
    }

    var l1MemSub = mode === 'mmap'
      ? 'mmap(fd) 파일 매핑 · 포인터 *p'
      : (mode === 'odirect' || mode === 'iouring'
          ? '정렬된 유저 버퍼 (malloc/ANON)'
          : '유저 버퍼 (read/write 대상)');

    return (
      '<svg viewBox="0 0 960 446" role="img" aria-label="Linux READ/WRITE 6계층 전체 파이프라인 지도">' +
      '<defs>' +
      '<marker id="mp-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--ok)" /></marker>' +
      '<marker id="mp-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--warn)" /></marker>' +
      '<marker id="mp-err" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--err)" /></marker>' +
      '<marker id="mp-mem" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--axis-mem)" /></marker>' +
      '<marker id="mp-pri" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--primary)" /></marker>' +
      '<marker id="mp-mut" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--text-muted)" /></marker>' +
      '</defs>' +

      /* Column Headers */
      '<text x="61" y="21" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text-muted)">계층</text>' +
      '<text x="314" y="21" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--axis-mem)">축 A · 가상 메모리 &amp; 주소 변환</text>' +
      '<text x="734" y="21" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--axis-io)">축 B · 파일 &amp; 스토리지 I/O</text>' +

      /* Layer Strips */
      '<rect x="10" y="34" width="102" height="54" rx="8" fill="var(--surface)" stroke="var(--border)" />' +
      '<text x="61" y="57" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">L1 유저 API</text>' +
      '<text x="61" y="75" text-anchor="middle" font-size="12" fill="var(--text-muted)">Syscall·플래그</text>' +

      '<rect x="10" y="100" width="102" height="54" rx="8" fill="var(--surface)" stroke="var(--border)" />' +
      '<text x="61" y="123" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">L2 커널 장부</text>' +
      '<text x="61" y="141" text-anchor="middle" font-size="12" fill="var(--text-muted)">추상화 객체</text>' +

      '<rect x="10" y="166" width="102" height="54" rx="8" fill="var(--surface)" stroke="var(--border)" />' +
      '<text x="61" y="189" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">L3 커널 DRAM</text>' +
      '<text x="61" y="207" text-anchor="middle" font-size="12" fill="var(--text-muted)">매핑 · 캐시</text>' +

      '<rect x="10" y="232" width="102" height="54" rx="8" fill="var(--surface)" stroke="var(--border)" />' +
      '<text x="61" y="255" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">L4 하위 커널</text>' +
      '<text x="61" y="273" text-anchor="middle" font-size="12" fill="var(--text-muted)">FS · 드라이버</text>' +

      '<rect x="10" y="298" width="102" height="54" rx="8" fill="var(--surface)" stroke="var(--border)" />' +
      '<text x="61" y="321" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">L5 하드웨어</text>' +
      '<text x="61" y="339" text-anchor="middle" font-size="12" fill="var(--text-muted)">CPU · 칩셋</text>' +

      '<rect x="10" y="364" width="102" height="54" rx="8" fill="var(--surface)" stroke="var(--border)" />' +
      '<text x="61" y="387" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">L6 물리 매체</text>' +
      '<text x="61" y="405" text-anchor="middle" font-size="12" fill="var(--text-muted)">RAM · SSD</text>' +

      /* Vertical structural connectors (subtle baseline + animated highlight) */
      '<path class="svg-edge" data-edge="e-a-12" d="M 314 88 L 314 98" fill="none" stroke="var(--axis-mem)" stroke-width="2.4" marker-end="url(#mp-mem)" />' +
      '<path class="svg-edge" data-edge="e-a-23" d="M 314 154 L 314 164" fill="none" stroke="var(--axis-mem)" stroke-width="2.4" marker-end="url(#mp-mem)" />' +
      '<path class="svg-edge" data-edge="e-a-34" d="M 314 220 L 314 230" fill="none" stroke="var(--axis-mem)" stroke-width="2.4" marker-end="url(#mp-mem)" />' +
      '<path class="svg-edge" data-edge="e-a-45" d="M 314 286 L 314 296" fill="none" stroke="var(--axis-mem)" stroke-width="2.4" marker-end="url(#mp-mem)" />' +
      '<path class="svg-edge" data-edge="e-a-56" d="M 314 352 L 314 362" fill="none" stroke="var(--ok)" stroke-width="2.6" marker-end="url(#mp-ok)" />' +

      '<path class="svg-edge" data-edge="e-b-12" d="M 734 88 L 734 98" fill="none" stroke="var(--axis-io)" stroke-width="2.4" marker-end="url(#mp-warn)" />' +
      '<path class="svg-edge" data-edge="e-b-23" d="M 734 154 L 734 164" fill="none" stroke="var(--axis-io)" stroke-width="2.4" marker-end="url(#mp-warn)" />' +
      '<path class="svg-edge" data-edge="e-b-34" d="M 734 220 L 734 230" fill="none" stroke="var(--axis-io)" stroke-width="2.4" marker-end="url(#mp-warn)" />' +
      '<path class="svg-edge" data-edge="e-b-45" d="M 734 286 L 734 296" fill="none" stroke="var(--axis-io)" stroke-width="2.4" marker-end="url(#mp-warn)" />' +
      '<path class="svg-edge" data-edge="e-b-56" d="M 734 352 L 734 362" fill="none" stroke="var(--axis-io)" stroke-width="2.4" marker-end="url(#mp-warn)" />' +

      /* Cross-axis bridges */
      '<path class="svg-edge" data-edge="e-l1-bridge" d="M 500 61 L 548 61" fill="none" stroke="var(--primary)" stroke-width="2.4" marker-start="url(#mp-pri)" marker-end="url(#mp-pri)" />' +
      '<path class="svg-edge" data-edge="e-l2-bridge" d="M 500 127 L 548 127" fill="none" stroke="var(--axis-mem)" stroke-width="2.4" marker-start="url(#mp-mem)" marker-end="url(#mp-mem)" />' +
      '<path class="svg-edge" data-edge="e-l3-pt-pc" d="M 500 193 L 548 193" fill="none" stroke="var(--ok)" stroke-width="3" marker-start="url(#mp-ok)" marker-end="url(#mp-ok)" />' +
      '<path class="svg-edge" data-edge="e-l4-gup-block" d="M 500 259 L 548 259" fill="none" stroke="var(--axis-mem)" stroke-width="2.6" marker-end="url(#mp-mem)" />' +
      '<path class="svg-edge" data-edge="e-l6-dram-ssd-r" d="M 548 391 L 503 391" fill="none" stroke="var(--ok)" stroke-width="3" marker-end="url(#mp-ok)" />' +
      '<path class="svg-edge" data-edge="e-l6-dram-ssd-w" d="M 500 391 L 545 391" fill="none" stroke="var(--warn)" stroke-width="3" marker-end="url(#mp-warn)" />' +

      /* CPU copy loop (between Page Cache and User Buffer) */
      '<path class="svg-edge" data-edge="e-buf-copy-r" d="M 548 182 L 524 182 L 524 72 L 545 72" fill="none" stroke="var(--err)" stroke-width="3" stroke-linejoin="round" marker-end="url(#mp-err)" />' +
      '<path class="svg-edge" data-edge="e-buf-copy-w" d="M 548 72 L 524 72 L 524 182 L 545 182" fill="none" stroke="var(--err)" stroke-width="3" stroke-linejoin="round" marker-end="url(#mp-err)" />' +

      /* Left fast path: mmap VA -> TLB -> DRAM */
      '<path class="svg-edge" data-edge="e-mmap-va-tlb" d="M 128 61 L 120 61 L 120 325 L 125 325" fill="none" stroke="var(--ok)" stroke-width="2.8" stroke-linejoin="round" marker-end="url(#mp-ok)" />' +

      /* Right highway: Direct DMA & SPDK bypass */
      '<path class="svg-edge" data-edge="e-direct-dma-r" d="M 920 391 L 940 391 L 940 61 L 923 61" fill="none" stroke="var(--ok)" stroke-width="3.2" stroke-linejoin="round" marker-end="url(#mp-ok)" />' +
      '<path class="svg-edge" data-edge="e-direct-dma-w" d="M 920 61 L 940 61 L 940 391 L 923 391" fill="none" stroke="var(--warn)" stroke-width="3.2" stroke-linejoin="round" marker-end="url(#mp-warn)" />' +
      '<path class="svg-edge" data-edge="e-spdk-doorbell" d="M 920 61 L 948 61 L 948 325 L 923 325" fill="none" stroke="var(--primary)" stroke-width="2.8" stroke-linejoin="round" marker-end="url(#mp-pri)" />' +

      /* ================== NODES (all clickable!) ================== */
      /* L1 */
      '<g class="svg-node is-clickable" data-node="l1_mem" data-concept="mmap">' +
      '<rect class="node-box" x="128" y="34" width="372" height="54" rx="8" fill="var(--card)" stroke="var(--axis-mem)" stroke-width="1.5" />' +
      '<text x="142" y="56" font-size="13" font-weight="700" fill="var(--text)">가상 주소 공간 · mmap() / 유저 버퍼</text>' +
      '<text x="142" y="75" font-size="12" fill="var(--text-muted)">' + l1MemSub + '</text></g>' +

      '<g class="svg-node is-clickable" data-node="l1_io" data-concept="' + l1IoConcept + '">' +
      '<rect class="node-box" x="548" y="34" width="372" height="54" rx="8" fill="var(--card)" stroke="var(--axis-io)" stroke-width="1.5" />' +
      '<text x="562" y="56" font-size="13" font-weight="700" fill="var(--text)">' + l1IoTitle + '</text>' +
      '<text x="562" y="75" font-size="12" fill="var(--text-muted)">' + l1IoSub + '</text></g>' +

      /* L2 */
      '<g class="svg-node is-clickable" data-node="l2_mem" data-concept="vma">' +
      '<rect class="node-box" x="128" y="100" width="372" height="54" rx="8" fill="var(--card)" stroke="var(--border-strong)" stroke-width="1.4" />' +
      '<text x="142" y="122" font-size="13" font-weight="700" fill="var(--text)">VMA (vm_area_struct)</text>' +
      '<text x="142" y="141" font-size="12" fill="var(--text-muted)">코드 · 힙 · 스택 · mmap 구간 장부</text></g>' +

      '<g class="svg-node is-clickable" data-node="l2_io" data-concept="vfs">' +
      '<rect class="node-box" x="548" y="100" width="372" height="54" rx="8" fill="var(--card)" stroke="var(--border-strong)" stroke-width="1.4" />' +
      '<text x="562" y="122" font-size="13" font-weight="700" fill="var(--text)">VFS (struct file · inode · dentry)</text>' +
      '<text x="562" y="141" font-size="12" fill="var(--text-muted)">O_DIRECT 플래그 저장 · 파일 추상화</text></g>' +

      /* L3 */
      '<g class="svg-node is-clickable" data-node="l3_mem" data-concept="page-table">' +
      '<rect class="node-box" x="128" y="166" width="372" height="54" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.6" />' +
      '<text x="142" y="188" font-size="13" font-weight="700" fill="var(--text)">Page Table (PTE)</text>' +
      '<text x="142" y="207" font-size="12" fill="var(--text-muted)">DRAM · VPN -&gt; 물리 PFN + 권한 비트</text></g>' +

      '<g class="svg-node is-clickable" data-node="l3_io" data-concept="page-cache">' +
      '<rect class="node-box" x="548" y="166" width="372" height="54" rx="8" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="1.6" />' +
      '<text x="562" y="188" font-size="13" font-weight="700" fill="var(--text)">OS Page Cache</text>' +
      '<text x="562" y="207" font-size="12" fill="var(--text-muted)">DRAM · (inode, offset) -&gt; PFN 공유 캐시</text></g>' +

      /* L4 */
      '<g class="svg-node is-clickable" data-node="l4_mem" data-concept="page-fault-gup">' +
      '<rect class="node-box" x="128" y="232" width="372" height="54" rx="8" fill="var(--card)" stroke="var(--border-strong)" stroke-width="1.4" />' +
      '<text x="142" y="254" font-size="13" font-weight="700" fill="var(--text)">Page Fault 핸들러 · GUP (Pin)</text>' +
      '<text x="142" y="273" font-size="12" fill="var(--text-muted)">Minor/Major Fault · pin_user_pages()</text></g>' +

      '<g class="svg-node is-clickable" data-node="l4_io" data-concept="fs-block">' +
      '<rect class="node-box" x="548" y="232" width="372" height="54" rx="8" fill="var(--info-soft)" stroke="var(--info)" stroke-width="1.5" />' +
      '<text x="562" y="254" font-size="13" font-weight="700" fill="var(--text)">FS(ext4/XFS) · Block(blk-mq) · NVMe drv</text>' +
      '<text x="562" y="273" font-size="12" fill="var(--text-muted)">Extent 매핑 · bio 제출 · 스케줄링</text></g>' +

      /* L5 */
      '<g class="svg-node is-clickable" data-node="l5_mem" data-concept="tlb">' +
      '<rect class="node-box" x="128" y="298" width="372" height="54" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.6" />' +
      '<text x="142" y="320" font-size="13" font-weight="700" fill="var(--text)">TLB (SRAM, ~1ns) · MMU</text>' +
      '<text x="142" y="339" font-size="12" fill="var(--text-muted)">동급: L1/L2/L3 Cache · IOTLB</text></g>' +

      '<g class="svg-node is-clickable" data-node="l5_io" data-concept="dma-iommu">' +
      '<rect class="node-box" x="548" y="298" width="372" height="54" rx="8" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.6" />' +
      '<text x="562" y="320" font-size="13" font-weight="700" fill="var(--text)">NVMe DMA 엔진 · IOMMU (IOTLB)</text>' +
      '<text x="562" y="339" font-size="12" fill="var(--text-muted)">Doorbell · IOVA-&gt;PA 변환 · CQ/MSI-X</text></g>' +

      /* L6 */
      '<g class="svg-node is-clickable" data-node="l6_mem" data-concept="dram-nvme">' +
      '<rect class="node-box" x="128" y="364" width="372" height="54" rx="8" fill="var(--card)" stroke="var(--border-strong)" stroke-width="1.5" />' +
      '<text x="142" y="386" font-size="13" font-weight="700" fill="var(--text)">물리 DRAM (PFN 프레임)</text>' +
      '<text x="142" y="405" font-size="12" fill="var(--text-muted)">Page Table · Page Cache · 유저 버퍼 공존</text></g>' +

      '<g class="svg-node is-clickable" data-node="l6_io" data-concept="dram-nvme">' +
      '<rect class="node-box" x="548" y="364" width="372" height="54" rx="8" fill="var(--card)" stroke="var(--border-strong)" stroke-width="1.5" />' +
      '<text x="562" y="386" font-size="13" font-weight="700" fill="var(--text)">NVMe SSD (FTL · 내부 DRAM/SLC 캐시)</text>' +
      '<text x="562" y="405" font-size="12" fill="var(--text-muted)">영구 플래시 저장 매체</text></g>' +

      /* Dynamic Badges */
      '<g class="svg-badge is-hidden-badge" data-badge="b-bypass-pc"><rect x="786" y="172" width="124" height="22" rx="11" fill="var(--err)" /><text x="848" y="187" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Page Cache 우회</text></g>' +
      '<g class="svg-badge is-hidden-badge" data-badge="b-bypass-k"><rect x="772" y="238" width="138" height="22" rx="11" fill="var(--err)" /><text x="841" y="253" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">L2~L4 전체 우회</text></g>' +
      '<g class="svg-badge is-hidden-badge" data-badge="b-copy"><rect x="444" y="116" width="160" height="22" rx="11" fill="var(--err)" /><text x="524" y="131" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">CPU 복사 (memcpy)</text></g>' +
      '<g class="svg-badge is-hidden-badge" data-badge="b-dirty"><rect x="786" y="172" width="124" height="22" rx="11" fill="var(--warn)" /><text x="848" y="187" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Dirty 표시 후 반환</text></g>' +
      '<g class="svg-badge is-hidden-badge" data-badge="b-pte"><rect x="442" y="182" width="164" height="22" rx="11" fill="var(--ok)" /><text x="524" y="197" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">PTE 직접 연결 (복사0)</text></g>' +
      '<g class="svg-badge is-hidden-badge" data-badge="b-tlb"><rect x="134" y="304" width="134" height="22" rx="11" fill="var(--ok)" /><text x="201" y="319" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">TLB Hit (~1ns)</text></g>' +
      '<g class="svg-badge is-hidden-badge" data-badge="b-dma"><rect x="794" y="40" width="118" height="22" rx="11" fill="var(--ok)" /><text x="853" y="55" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Direct DMA</text></g>' +
      '<g class="svg-badge is-hidden-badge" data-badge="b-sync"><rect x="774" y="370" width="136" height="22" rx="11" fill="var(--warn)" /><text x="842" y="385" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">fsync/O_DSYNC 별도</text></g>' +

      /* Bottom Legend */
      '<text x="12" y="438" font-size="12" fill="var(--text-muted)">노드 클릭 -&gt; 아래 상세 시뮬레이터 열기  |  실선 애니메이션 = 현재 단계 활성 흐름  |  오른쪽 우회 레인 = Direct DMA / Kernel Bypass</text>' +
      '</svg>'
    );
  };

  S.MASTER_SCENARIOS = {
    buffered: {
      read: [
        {
          title: '1. read() 시스템 콜 -> VFS 진입',
          detail: '유저 앱이 read(fd, buf, len)를 호출해 L2 VFS 계층으로 들어갑니다. 파일 권한과 오프셋을 검사한 뒤 기본 Buffered 읽기 경로로 넘깁니다.',
          nodes: ['l1_io', 'l2_io'],
          edges: ['e-b-12'],
          badges: [],
          symbols: ['sys_read()', 'vfs_read()'],
        },
        {
          title: '2. L3 OS Page Cache 조회 (Miss)',
          detail: '커널이 (inode, offset)으로 Page Cache를 찾습니다. DRAM에 아직 없다면 Cache Miss로 판단하고 하위 L4 파일시스템과 블록 계층으로 내려갑니다.',
          nodes: ['l2_io', 'l3_io', 'l4_io'],
          edges: ['e-b-23', 'e-b-34'],
          badges: [],
          symbols: ['filemap_read()', 'Cache Miss'],
        },
        {
          title: '3. L4~L6 1차 DMA (NVMe -> Page Cache DRAM)',
          detail: 'FS가 LBA를 찾고 bio를 제출하면 L5 DMA 엔진과 IOMMU를 거쳐 NVMe 데이터가 L6 물리 DRAM의 Page Cache 프레임으로 올라옵니다.',
          nodes: ['l4_io', 'l5_io', 'l6_io', 'l6_mem', 'l3_io'],
          edges: ['e-b-45', 'e-b-56', 'e-l6-dram-ssd-r'],
          badges: [],
          symbols: ['submit_bio()', 'DMA Engine', 'Read-Ahead'],
        },
        {
          title: '4. 2차 CPU 복사 (Page Cache -> 유저 버퍼)',
          detail: 'CPU가 커널 Page Cache 프레임에서 유저 공간 버퍼로 바이트를 복사(copy_to_user)합니다. 메모리를 2벌 사용하고 CPU 시간을 소모합니다.',
          nodes: ['l3_io', 'l1_io'],
          edges: ['e-buf-copy-r'],
          badges: ['b-copy'],
          symbols: ['copy_to_user()', 'Double Buffering'],
        },
        {
          title: '5. 재읽기 시 Page Cache Hit',
          detail: '같은 범위를 다시 읽으면 L4~L6 디스크 I/O를 모두 생략하고 L3 DRAM 캐시에서 CPU 복사만으로 빠르게 반환합니다.',
          nodes: ['l1_io', 'l2_io', 'l3_io'],
          edges: ['e-b-12', 'e-b-23', 'e-buf-copy-r'],
          badges: ['b-copy'],
          symbols: ['Cache Hit', 'Zero Disk I/O'],
        },
      ],
      write: [
        {
          title: '1. write() 시스템 콜 -> VFS 진입',
          detail: '유저 앱이 write(fd, buf, len)를 호출합니다. VFS가 파일 크기와 락 상태를 확인합니다.',
          nodes: ['l1_io', 'l2_io'],
          edges: ['e-b-12'],
          badges: [],
          symbols: ['sys_write()', 'vfs_write()'],
        },
        {
          title: '2. CPU 복사 (유저 버퍼 -> Page Cache)',
          detail: '유저 버퍼의 바이트가 L3 OS Page Cache로 복사됩니다(copy_from_user).',
          nodes: ['l1_io', 'l3_io'],
          edges: ['e-buf-copy-w'],
          badges: ['b-copy'],
          symbols: ['copy_from_user()'],
        },
        {
          title: '3. Dirty 표시 후 즉시 반환',
          detail: '커널은 해당 페이지를 Dirty로 표시하고 디스크에 쓰기 전에 바로 반환합니다. 속도는 빠르지만 전원 차단 시 데이터 유실 위험이 있습니다.',
          nodes: ['l3_io', 'l1_io'],
          edges: [],
          badges: ['b-dirty'],
          symbols: ['folio_mark_dirty()', 'Delayed Write'],
        },
        {
          title: '4. 비동기 Writeback (L4 -> L5 -> L6 SSD)',
          detail: '백그라운드 Flusher나 fsync() 호출 시점에 Dirty Page들이 L4 FS/Block, L5 DMA/IOMMU를 거쳐 NVMe SSD에 기록됩니다.',
          nodes: ['l3_io', 'l4_io', 'l5_io', 'l6_io'],
          edges: ['e-b-34', 'e-b-45', 'e-b-56'],
          badges: ['b-sync'],
          symbols: ['bdi_writeback', 'fsync()'],
        },
      ],
    },
    odirect: {
      read: [
        {
          title: '1. 정렬된 유저 버퍼로 O_DIRECT read() 호출',
          detail: '버퍼 주소, 오프셋, 크기를 512B/4KB로 정렬해 호출합니다. VFS는 struct file의 O_DIRECT 플래그를 확인합니다.',
          nodes: ['l1_mem', 'l1_io', 'l2_io'],
          edges: ['e-l1-bridge', 'e-b-12'],
          badges: [],
          symbols: ['O_DIRECT', 'posix_memalign()'],
        },
        {
          title: '2. L3 OS Page Cache만 우회 (Bypass)',
          detail: 'O_DIRECT는 L3의 Page Cache 조회·적재를 건너뜁니다. 반면 L4 커널 I/O 스택과 축 A의 주소 변환은 그대로 사용합니다.',
          nodes: ['l2_io', 'l3_io', 'l4_io'],
          edges: ['e-b-23', 'e-b-34'],
          badges: ['b-bypass-pc'],
          symbols: ['IOCB_DIRECT', 'Not Kernel Bypass'],
        },
        {
          title: '3. 유저 Page Table 조회 및 GUP Pin 고정',
          detail: '유저 버퍼의 가상 주소를 L3 Page Table(L5 TLB는 일반 접근 시 사용)에서 찾아 물리 프레임(PFN)을 확인하고, L4 GUP로 DMA 중 이동하지 못하게 고정합니다.',
          nodes: ['l1_mem', 'l3_mem', 'l4_mem', 'l4_io'],
          edges: ['e-a-34', 'e-l4-gup-block'],
          badges: [],
          symbols: ['pin_user_pages()', 'PFN'],
        },
        {
          title: '4. L4 FS · Block · NVMe 드라이버 통과',
          detail: 'Extent 매핑과 blk-mq 스케줄링을 거쳐 유저 PFN을 직접 가리키는 bio 요청을 L5 DMA/IOMMU로 전달합니다.',
          nodes: ['l4_io', 'l5_io', 'l6_io'],
          edges: ['e-b-45', 'e-b-56'],
          badges: [],
          symbols: ['iomap_dio_rw()', 'blk-mq'],
        },
        {
          title: '5. 1단계 Direct DMA (NVMe -> 유저 버퍼)',
          detail: 'NVMe가 Page Cache를 건너뛰고 정렬된 유저 버퍼 DRAM으로 직접 DMA 전송합니다. CPU 복사가 0회이며 완료 후 Pin을 해제합니다.',
          nodes: ['l6_io', 'l5_io', 'l1_io', 'l1_mem'],
          edges: ['e-direct-dma-r', 'e-l1-bridge'],
          badges: ['b-dma'],
          symbols: ['Direct DMA', 'unpin_user_pages()'],
        },
      ],
      write: [
        {
          title: '1. 정렬된 유저 버퍼로 O_DIRECT write() 호출',
          detail: 'DMA 완료 전에 유저가 버퍼를 덮어쓰지 않도록 유지한 채 write()를 호출합니다.',
          nodes: ['l1_mem', 'l1_io', 'l2_io'],
          edges: ['e-l1-bridge', 'e-b-12'],
          badges: [],
          symbols: ['O_DIRECT', 'write()'],
        },
        {
          title: '2. Page Cache 우회 + 버퍼 PFN 고정(GUP)',
          detail: 'Dirty Page를 만들지 않고, 유저 Page Table에서 버퍼 물리 프레임을 찾아 Pin 고정합니다. 겹친 기존 캐시가 있으면 먼저 Flush·무효화합니다.',
          nodes: ['l3_io', 'l3_mem', 'l4_mem', 'l4_io'],
          edges: ['e-l4-gup-block'],
          badges: ['b-bypass-pc'],
          symbols: ['invalidate_inode_pages2()', 'GUP'],
        },
        {
          title: '3. 1단계 Direct DMA (유저 버퍼 -> NVMe)',
          detail: 'L4 FS/Block과 L5 DMA/IOMMU를 통해 유저 버퍼에서 NVMe SSD로 직접 전송합니다. OS Writeback 지연 변동이 사라집니다.',
          nodes: ['l1_io', 'l4_io', 'l5_io', 'l6_io'],
          edges: ['e-direct-dma-w', 'e-b-45', 'e-b-56'],
          badges: ['b-dma'],
          symbols: ['Direct DMA', 'Zero Dirty Buffer'],
        },
        {
          title: '4. 영속성은 fsync / O_DSYNC로 별도 보장',
          detail: '메타데이터 갱신과 SSD 내부 휘발성 캐시 플러시는 O_DIRECT만으로 보장되지 않으므로 fsync() 또는 O_DSYNC를 병행해야 합니다.',
          nodes: ['l4_io', 'l6_io'],
          edges: ['e-b-56'],
          badges: ['b-sync'],
          symbols: ['fsync()', 'O_DSYNC', 'FUA'],
        },
      ],
    },
    mmap: {
      read: [
        {
          title: '1. mmap(fd) 호출 (L2 VMA <-> VFS 연결)',
          detail: '디스크 I/O 없이 L2 VMA에 파일 매핑 구간만 등록합니다. 축 A(가상 메모리)와 축 B(파일)가 여기서 처음 연결됩니다.',
          nodes: ['l1_mem', 'l2_mem', 'l2_io'],
          edges: ['e-a-12', 'e-l2-bridge'],
          badges: [],
          symbols: ['mmap()', 'VMA', 'VFS'],
        },
        {
          title: '2. 포인터(*p) 첫 접근 -> Page Fault (PTE=0)',
          detail: '아직 L3 Page Table에 매핑이 없어 하드웨어 예외가 발생하고 L4 Page Fault 핸들러가 실행됩니다.',
          nodes: ['l1_mem', 'l3_mem', 'l4_mem'],
          edges: ['e-a-23', 'e-a-34'],
          badges: [],
          symbols: ['do_page_fault()', 'Present=0'],
        },
        {
          title: '3. Page Cache 검색 및 Major Fault DMA',
          detail: 'L3 Page Cache에 페이지가 있으면 디스크 I/O 없이 연결(Minor Fault)하고, 없으면 L4~L6을 거쳐 NVMe에서 Page Cache로 DMA 로드합니다(Major Fault).',
          nodes: ['l3_io', 'l4_io', 'l5_io', 'l6_io', 'l6_mem'],
          edges: ['e-b-34', 'e-b-45', 'e-b-56', 'e-l6-dram-ssd-r'],
          badges: [],
          symbols: ['filemap_fault()', 'Major/Minor Fault'],
        },
        {
          title: '4. L3 Page Table <-> Page Cache 직접 연결',
          detail: 'CPU 복사 없이 Page Table(PTE)이 Page Cache 물리 프레임(PFN)을 바로 가리키도록 설정합니다.',
          nodes: ['l3_mem', 'l3_io'],
          edges: ['e-l3-pt-pc'],
          badges: ['b-pte'],
          symbols: ['set_pte_at()', 'Zero Copy'],
        },
        {
          title: '5. 재접근 시 L5 TLB Hit -> L6 DRAM 직행',
          detail: '이후 *p 읽기는 시스템 콜 없이 L5 TLB Hit(~1ns)만으로 L6 물리 DRAM의 Page Cache 프레임을 직접 읽습니다.',
          nodes: ['l1_mem', 'l5_mem', 'l6_mem'],
          edges: ['e-mmap-va-tlb', 'e-a-56'],
          badges: ['b-tlb'],
          symbols: ['TLB Hit', 'No Syscall'],
        },
      ],
      write: [
        {
          title: '1. 포인터(*p)에 직접 쓰기 (TLB/Page Table 경유)',
          detail: 'write() 시스템 콜 대신 일반 메모리 store 명령으로 가상 주소에 씁니다. 첫 쓰기 시 Write Fault가 발생해 쓰기 권한과 Dirty 추적을 켭니다.',
          nodes: ['l1_mem', 'l5_mem', 'l3_mem'],
          edges: ['e-mmap-va-tlb', 'e-a-23'],
          badges: ['b-tlb'],
          symbols: ['store *p', 'Write Fault'],
        },
        {
          title: '2. Page Cache 프레임 직접 수정 & Dirty 표시',
          detail: 'PTE가 가리키는 Page Cache 물리 프레임이 곧바로 수정되고 Dirty 상태로 표시됩니다. 별도 CPU 복사가 없습니다.',
          nodes: ['l3_mem', 'l3_io', 'l6_mem'],
          edges: ['e-l3-pt-pc'],
          badges: ['b-dirty'],
          symbols: ['PTE Dirty Bit', 'folio_mark_dirty()'],
        },
        {
          title: '3. 비동기 Writeback 또는 msync()',
          detail: '변경 사항은 백그라운드 Writeback으로 천천히 디스크에 내려가며, 즉시 반영이 필요하면 msync()를 호출해야 합니다.',
          nodes: ['l3_io', 'l4_io', 'l5_io', 'l6_io'],
          edges: ['e-b-34', 'e-b-45', 'e-b-56'],
          badges: ['b-sync'],
          symbols: ['msync()', 'bdi_writeback'],
        },
        {
          title: '4. 주의: 동일 파일에 O_DIRECT와 혼용 금지',
          detail: 'mmap은 VFS 락 없이 메모리를 직접 고치므로, 같은 파일에 O_DIRECT를 섞으면 강제 무효화·TLB Shootdown·EBUSY 불일치가 발생합니다.',
          nodes: ['l3_mem', 'l3_io', 'l5_mem'],
          edges: ['e-l3-pt-pc'],
          badges: ['b-bypass-pc'],
          symbols: ['EBUSY', 'TLB Shootdown'],
        },
      ],
    },
    iouring: {
      read: [
        {
          title: '1. mmap 공유 SQ/CQ 링에 다수 SQE 적재',
          detail: '유저 앱이 정렬된 O_DIRECT 읽기 요청(SQE) 수십 개를 공유 링 버퍼(SQ)에 채웁니다. 아직 시스템 콜이 없습니다.',
          nodes: ['l1_mem', 'l1_io'],
          edges: ['e-l1-bridge'],
          badges: [],
          symbols: ['SQE', 'mmap SQ/CQ Ring'],
        },
        {
          title: '2. io_uring_enter() 1회 제출 + Page Cache 우회',
          detail: '시스템 콜 1회(SQPOLL 모드 시 0회)로 여러 요청을 한꺼번에 커널에 넘기고, O_DIRECT 플래그로 L3 Page Cache를 우회합니다.',
          nodes: ['l1_io', 'l2_io', 'l3_io', 'l4_io'],
          edges: ['e-b-12', 'e-b-23', 'e-b-34'],
          badges: ['b-bypass-pc'],
          symbols: ['io_uring_enter()', 'SQPOLL'],
        },
        {
          title: '3. 등록 버퍼(Fixed) 또는 GUP Pin -> 병렬 blk-mq',
          detail: 'IORING_REGISTER_BUFFERS로 버퍼를 미리 고정해 두면 매 요청마다 Page Table/GUP Pin 비용을 다시 치르지 않고 바로 L4로 제출합니다.',
          nodes: ['l3_mem', 'l4_mem', 'l4_io', 'l5_io'],
          edges: ['e-l4-gup-block', 'e-b-45'],
          badges: [],
          symbols: ['IORING_REGISTER_BUFFERS', 'blk-mq'],
        },
        {
          title: '4. 병렬 Direct DMA -> 공유 CQ 무복사 회수',
          detail: 'NVMe에서 유저 버퍼로 병렬 DMA가 끝나면 커널이 공유 CQ에 CQE를 쓰고, 유저는 시스템 콜 없이 즉시 완료를 수거합니다.',
          nodes: ['l6_io', 'l5_io', 'l1_io', 'l1_mem'],
          edges: ['e-direct-dma-r', 'e-l1-bridge'],
          badges: ['b-dma'],
          symbols: ['CQE', 'Direct DMA'],
        },
      ],
      write: [
        {
          title: '1. 정렬 버퍼 준비 및 SQE 배치 적재',
          detail: '유저가 정렬된 쓰기 버퍼와 SQE 여러 개를 공유 SQ 링에 연속으로 채웁니다.',
          nodes: ['l1_mem', 'l1_io'],
          edges: ['e-l1-bridge'],
          badges: [],
          symbols: ['io_uring_prep_write()', 'SQE'],
        },
        {
          title: '2. 일괄 제출 및 Page Cache 우회',
          detail: 'io_uring_enter() 1회로 커널에 넘기며, O_DIRECT로 Dirty Page 생성을 건너뜁니다.',
          nodes: ['l1_io', 'l2_io', 'l3_io', 'l4_io'],
          edges: ['e-b-12', 'e-b-34'],
          badges: ['b-bypass-pc'],
          symbols: ['io_uring_enter()', 'O_DIRECT'],
        },
        {
          title: '3. 병렬 Direct DMA (유저 버퍼 -> NVMe)',
          detail: '고정된 유저 버퍼에서 NVMe SSD로 병렬 DMA가 진행되며, 높은 큐 깊이(QD)로 대역폭을 최대로 끌어올립니다.',
          nodes: ['l1_io', 'l5_io', 'l6_io'],
          edges: ['e-direct-dma-w', 'e-b-56'],
          badges: ['b-dma'],
          symbols: ['Direct DMA', 'High QD'],
        },
        {
          title: '4. CQ 완료 확인 (필요 시 fsync SQE 연결)',
          detail: '공유 CQ에서 CQE를 수거하며, 영속성이 필요하면 io_uring의 fsync SQE를 함께 제출합니다.',
          nodes: ['l5_io', 'l1_io', 'l6_io'],
          edges: ['e-direct-dma-r'],
          badges: ['b-sync'],
          symbols: ['CQE', 'IORING_OP_FSYNC'],
        },
      ],
    },
    spdk: {
      read: [
        {
          title: '1. VFIO 바인딩 + Hugepage 고정 버퍼',
          detail: '초기화 시점에 NVMe 장치를 커널에서 분리하고 Hugepage 메모리 위에 유저 SQ/CQ와 DMA 버퍼를 배치합니다.',
          nodes: ['l1_mem', 'l1_io', 'l5_io'],
          edges: ['e-l1-bridge'],
          badges: [],
          symbols: ['VFIO', 'Hugepages'],
        },
        {
          title: '2. L2~L4 커널 스택 전체 우회 (Kernel Bypass)',
          detail: 'VFS, Page Cache, 파일시스템, Block, 커널 NVMe 드라이버를 모두 건너뜁니다. O_DIRECT보다 훨씬 깊은 우회입니다.',
          nodes: ['l1_io', 'l2_io', 'l3_io', 'l4_io'],
          edges: [],
          badges: ['b-bypass-k'],
          symbols: ['Kernel Bypass', 'Zero Syscall'],
        },
        {
          title: '3. PCIe MMIO Doorbell 직접 링',
          detail: '유저 SPDK 드라이버가 L5 NVMe 컨트롤러의 Doorbell 레지스터를 직접 두드려 읽기를 시작합니다.',
          nodes: ['l1_io', 'l5_io', 'l6_io'],
          edges: ['e-spdk-doorbell', 'e-b-56'],
          badges: [],
          symbols: ['MMIO Doorbell', 'NVMe SQ'],
        },
        {
          title: '4. Direct DMA + 무인터럽트 유저 폴링',
          detail: 'NVMe가 Hugepage 버퍼로 직접 DMA를 마치면, 전담 CPU 코어가 인터럽트 없이 CQ를 폴링해 마이크로초(us) 수준으로 수거합니다.',
          nodes: ['l6_io', 'l5_io', 'l1_io', 'l1_mem'],
          edges: ['e-direct-dma-r'],
          badges: ['b-dma'],
          symbols: ['Direct DMA', 'Busy Polling'],
        },
      ],
      write: [
        {
          title: '1. Hugepage 버퍼 작성 및 유저 SQ 명령 기록',
          detail: '시스템 콜 없이 유저 공간 NVMe 드라이버가 직접 LBA와 버퍼 주소를 SQ에 적습니다.',
          nodes: ['l1_mem', 'l1_io'],
          edges: ['e-l1-bridge'],
          badges: [],
          symbols: ['Hugepages', 'spdk_nvme_ns_cmd_write()'],
        },
        {
          title: '2. L2~L4 전체 우회 후 Doorbell 직접 쓰기',
          detail: '커널 VFS/Page Cache/FS/Block을 전부 생략하고 PCIe Doorbell에 직접 기록합니다.',
          nodes: ['l1_io', 'l2_io', 'l3_io', 'l4_io', 'l5_io'],
          edges: ['e-spdk-doorbell'],
          badges: ['b-bypass-k'],
          symbols: ['Kernel Bypass', 'MMIO Doorbell'],
        },
        {
          title: '3. Direct DMA (Hugepage 버퍼 -> NVMe SSD)',
          detail: 'IOMMU를 통과한 장치 DMA 엔진이 유저 버퍼를 읽어 SSD로 전송합니다.',
          nodes: ['l1_io', 'l5_io', 'l6_io'],
          edges: ['e-direct-dma-w', 'e-b-56'],
          badges: ['b-dma'],
          symbols: ['Direct DMA', 'IOMMU'],
        },
        {
          title: '4. 유저 폴링 완료 수거 (SSD Flush는 별도 명령)',
          detail: 'CQ 폴링으로 쓰기 완료를 확인합니다. 장치 내부 휘발성 캐시 플러시가 필요하면 NVMe Flush 명령을 직접 보냅니다.',
          nodes: ['l5_io', 'l1_io', 'l6_io'],
          edges: ['e-spdk-doorbell'],
          badges: ['b-sync'],
          symbols: ['Polling', 'NVMe FLUSH'],
        },
      ],
    },
  };
})(window.LinuxIOStudy);

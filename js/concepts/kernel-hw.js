window.LinuxIOStudy = window.LinuxIOStudy || { CONCEPTS: {} };

(function (C) {
  function defs(prefix) {
    return (
      '<defs>' +
      '<marker id="' + prefix + '-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--ok)" /></marker>' +
      '<marker id="' + prefix + '-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--warn)" /></marker>' +
      '<marker id="' + prefix + '-mem" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--axis-mem)" /></marker>' +
      '<marker id="' + prefix + '-pri" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--primary)" /></marker>' +
      '</defs>'
    );
  }

  /* -------------------------------------------------------------
   * 9. DMA & IOMMU (IOTLB)
   * ----------------------------------------------------------- */
  C['dma-iommu'] = {
    id: 'dma-iommu',
    title: 'DMA & IOMMU (IOTLB)',
    shortTitle: 'DMA / IOMMU',
    layers: ['L5'],
    axis: 'bridge',
    status: 'done',
    summary: 'CPU가 바이트를 직접 옮기지 않고 장치 DMA 엔진이 DRAM과 데이터를 주고받는 하드웨어 경로입니다. IOMMU는 장치용 MMU로서 주소 변환과 격리를 담당합니다.',
    peers: [
      { label: 'CPU MMU (IOMMU 동급)', id: 'page-table' },
      { label: 'CPU TLB (IOTLB 동급)', id: 'tlb' },
      { label: '메모리 컨트롤러 (IMC)', id: null },
      { label: 'SPDK (VFIO + IOMMU)', id: 'spdk' },
    ],
    pitfalls: [
      'DMA가 CPU를 거치지 않으므로 DMA 도중 버퍼가 스왑되거나 이동되면 엉뚱한 메모리가 덮어씌워집니다. 그래서 O_DIRECT는 GUP Pin을 사용합니다.',
      'CPU의 (MMU, TLB, Page Table)과 장치의 (IOMMU, IOTLB, IOMMU Page Table)은 정확히 1:1 대칭 구조입니다.',
    ],
    symmetryTable: {
      headers: ['역할', 'CPU 측 (프로세스 접근)', '장치 측 (DMA 접근)'],
      rows: [
        ['변환 하드웨어', 'MMU', 'IOMMU'],
        ['고속 주소 캐시 (SRAM)', 'TLB', 'IOTLB'],
        ['주소 변환표 (DRAM)', 'Page Table (VA -&gt; PA)', 'IOMMU Page Table (IOVA -&gt; PA)'],
        ['격리 목적', '프로세스 간 메모리 보호', '장치의 무단 DRAM 접근 차단'],
      ],
    },
    related: ['page-table', 'tlb', 'o-direct', 'spdk'],
    scenarios: [
      {
        id: 'flow',
        label: 'DMA + IOMMU 전송 흐름',
        svg:
          '<svg viewBox="0 0 860 286" role="img" aria-label="NVMe DMA와 IOMMU, IOTLB 주소 변환 흐름">' +
          defs('dm') +
          '<rect x="12" y="10" width="836" height="82" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<rect x="12" y="102" width="836" height="90" rx="9" fill="var(--surface)" stroke="var(--border)" />' +
          '<rect x="12" y="202" width="836" height="74" rx="9" fill="var(--card)" stroke="var(--border)" />' +

          '<g class="svg-node" data-node="cpu"><rect class="node-box" x="34" y="26" width="194" height="50" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.5" />' +
          '<text x="131" y="47" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">CPU (드라이버)</text>' +
          '<text x="131" y="65" text-anchor="middle" font-size="12" fill="var(--text-muted)">SQ 작성 · Doorbell 쓰기</text></g>' +

          '<g class="svg-node" data-node="dram"><rect class="node-box" x="288" y="26" width="286" height="50" rx="8" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.5" />' +
          '<text x="431" y="47" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">DRAM (고정 버퍼 · SQ / CQ)</text>' +
          '<text x="431" y="65" text-anchor="middle" font-size="12" fill="var(--text-muted)">물리 주소 PA (PFN)</text></g>' +

          '<g class="svg-node" data-node="iopt"><rect class="node-box" x="616" y="26" width="210" height="50" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.5" />' +
          '<text x="721" y="47" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">IOMMU Page Table</text>' +
          '<text x="721" y="65" text-anchor="middle" font-size="12" fill="var(--text-muted)">IOVA -&gt; PA (DRAM)</text></g>' +

          '<g class="svg-node" data-node="iommu"><rect class="node-box" x="288" y="116" width="538" height="62" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.6" />' +
          '<text x="557" y="143" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">IOMMU + IOTLB (장치용 MMU · SRAM 캐시)</text>' +
          '<text x="557" y="164" text-anchor="middle" font-size="12" fill="var(--text-muted)">IOVA를 물리 PA로 변환하고 허용된 영역만 통과시킴</text></g>' +

          '<g class="svg-node" data-node="nvme"><rect class="node-box" x="288" y="216" width="538" height="46" rx="8" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="1.6" />' +
          '<text x="557" y="244" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">NVMe 컨트롤러 (DMA 엔진 · Doorbell · MSI-X)</text></g>' +

          '<path class="svg-edge" data-edge="e-sq" d="M 228 51 L 285 51" fill="none" stroke="var(--primary)" stroke-width="2.4" marker-end="url(#dm-pri)" />' +
          '<path class="svg-edge" data-edge="e-db" d="M 131 76 L 131 239 L 285 239" fill="none" stroke="var(--primary)" stroke-width="2.6" stroke-linejoin="round" marker-end="url(#dm-pri)" />' +
          '<path class="svg-edge" data-edge="e-dma-up" d="M 431 216 L 431 181" fill="none" stroke="var(--warn)" stroke-width="3" marker-end="url(#dm-warn)" />' +
          '<path class="svg-edge" data-edge="e-iopt" d="M 721 116 L 721 79" fill="none" stroke="var(--axis-mem)" stroke-width="2.4" marker-start="url(#dm-mem)" marker-end="url(#dm-mem)" />' +
          '<path class="svg-edge" data-edge="e-pa" d="M 431 116 L 431 79" fill="none" stroke="var(--ok)" stroke-width="3" marker-end="url(#dm-ok)" />' +
          '<path class="svg-edge" data-edge="e-irq" d="M 288 252 L 90 252 L 90 79" fill="none" stroke="var(--ok)" stroke-width="2.4" stroke-dasharray="6 4" stroke-linejoin="round" marker-end="url(#dm-ok)" />' +

          '<g class="svg-badge is-hidden-badge" data-badge="b-db"><rect x="44" y="140" width="174" height="22" rx="11" fill="var(--primary)" /><text x="131" y="155" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">MMIO Doorbell 1회</text></g>' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-irq"><rect x="34" y="190" width="170" height="22" rx="11" fill="var(--ok)" /><text x="119" y="205" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">CQ 기록 + MSI-X 통지</text></g>' +
          '</svg>',
        steps: [
          {
            title: '1. 드라이버가 DRAM에 고정 버퍼와 SQ 명령 작성',
            detail: '커널 드라이버가 버퍼 주소(IOVA/PA), 파일 오프셋, 전송 길이를 담은 명령 엔트리를 DRAM의 Submission Queue(SQ)에 기록합니다.',
            nodes: ['cpu', 'dram'],
            edges: ['e-sq'],
            badges: [],
            symbols: ['Submission Queue', 'PRP / SGL'],
          },
          {
            title: '2. CPU가 PCIe Doorbell 1회 쓰고 해제',
            detail: 'CPU는 NVMe 레지스터(Doorbell)에 새 SQ tail 번호만 쓰고 바로 다른 작업을 처리합니다. 실제 데이터 전송은 하드웨어에 위임합니다.',
            nodes: ['cpu', 'nvme'],
            edges: ['e-db'],
            badges: ['b-db'],
            symbols: ['MMIO Doorbell', 'PCIe'],
          },
          {
            title: '3. NVMe DMA 엔진이 전송 시작',
            detail: '컨트롤러 내부 DMA 엔진이 SQ 명령을 읽어온 뒤 IOVA 주소를 실어 PCIe 버스로 메모리 읽기·쓰기를 요청합니다.',
            nodes: ['nvme', 'iommu'],
            edges: ['e-dma-up'],
            badges: [],
            symbols: ['DMA Engine', 'IOVA'],
          },
          {
            title: '4. IOMMU & IOTLB 주소 변환 및 격리',
            detail: 'IOTLB에서 IOVA -> PA 변환을 먼저 찾고(미스 시 IOMMU Page Table 탐색), 허용된 물리 DRAM 프레임으로만 접근을 통과시킵니다.',
            nodes: ['iommu', 'iopt', 'dram'],
            edges: ['e-iopt', 'e-pa'],
            badges: [],
            symbols: ['IOMMU', 'IOTLB', 'IOVA -> PA'],
          },
          {
            title: '5. Completion Queue 기록 및 MSI-X 인터럽트',
            detail: '전송이 끝나면 NVMe가 CQ에 완료 엔트리를 쓰고 MSI-X 인터럽트(또는 폴링)로 CPU에 알려줍니다.',
            nodes: ['nvme', 'cpu', 'dram'],
            edges: ['e-irq'],
            badges: ['b-irq'],
            symbols: ['Completion Queue', 'MSI-X'],
          },
        ],
      },
    ],
  };

  /* -------------------------------------------------------------
   * 10~14. Draft Starter Concepts (Ready to expand one by one!)
   * ----------------------------------------------------------- */
  C['vfs'] = {
    id: 'vfs',
    title: 'VFS (struct file · inode · dentry)',
    shortTitle: 'VFS',
    layers: ['L2'],
    axis: 'io',
    status: 'draft',
    summary: '다양한 파일시스템(ext4, XFS, procfs 등)을 open/read/write라는 하나의 공통 인터페이스로 감싸는 커널 추상화 계층입니다.',
    peers: [
      { label: 'VMA (가상 메모리 축 동급)', id: 'vma' },
      { label: 'ext4 / XFS', id: 'fs-block' },
    ],
    pitfalls: [
      'O_DIRECT 같은 열기 옵션은 inode가 아니라 열린 파일 핸들인 struct file(f_flags)에 저장됩니다.',
    ],
    todo: [
      'struct file, inode, dentry, super_block 4대 객체의 연결 관계 SVG 그리기',
      '동일 파일을 두 번 open() 했을 때 공유되는 것(inode)과 분리되는 것(file, offset) 정리',
      'dcache / icache 조회와 경로 탐색(path walk) 단계별 시뮬레이터 추가',
    ],
    related: ['vma', 'buffered-io', 'o-direct', 'page-cache'],
  };

  C['vma'] = {
    id: 'vma',
    title: 'VMA (vm_area_struct)',
    shortTitle: 'VMA',
    layers: ['L2'],
    axis: 'mem',
    status: 'draft',
    summary: '프로세스의 가상 주소 공간(mm_struct) 안에서 코드, 힙, 스택, mmap 구간을 각각 기록하는 논리 지도입니다.',
    peers: [
      { label: 'VFS (스토리지 축 동급)', id: 'vfs' },
      { label: 'mmap', id: 'mmap' },
      { label: 'Page Table (실제 PTE)', id: 'page-table' },
    ],
    pitfalls: [
      'VMA는 "사용할 권리가 있는 가상 주소 구간"이고, Page Table은 "실제 물리 프레임(PFN)이 연결된 상태"입니다. Demand Paging 덕분에 VMA는 있어도 PTE는 아직 비어 있을 수 있습니다.',
    ],
    todo: [
      'mm_struct -> Maple Tree(VMA) -> Page Table 관계 SVG 그리기',
      '/proc/<pid>/maps 출력 줄과 VMA 필드 1:1 매핑 예시 추가',
      'mmap(), brk(), mprotect() 호출 시 VMA 분할·병합 동작 정리',
    ],
    related: ['vfs', 'mmap', 'page-table', 'page-fault-gup'],
  };

  C['page-fault-gup'] = {
    id: 'page-fault-gup',
    title: 'Page Fault & GUP (pin_user_pages)',
    shortTitle: 'Fault / GUP',
    layers: ['L4'],
    axis: 'mem',
    status: 'draft',
    summary: 'PTE=0 접근을 복구하는 Page Fault 핸들러와, O_DIRECT DMA 동안 유저 버퍼 물리 프레임을 고정하는 GUP(Get User Pages) 계층입니다.',
    peers: [
      { label: 'kswapd (페이지 회수)', id: null },
      { label: 'Buddy / Slab 할당자', id: null },
      { label: 'FS / Block (스토리지 축 동급)', id: 'fs-block' },
    ],
    pitfalls: [
      'O_DIRECT 시 유저 페이지가 Pin되어 있지 않으면 DMA가 진행되는 동안 회수·이동되어 다른 데이터가 덮어씌워질 수 있습니다.',
    ],
    todo: [
      'Minor Fault, Major Fault, Copy-on-Write(COW) Fault 3분기 SVG 추가',
      'get_user_pages() vs pin_user_pages() 차이 정리',
      'O_DIRECT 완료 후 unpin_user_pages()와 dirty 표시 조건 정리',
    ],
    related: ['page-table', 'tlb', 'o-direct', 'mmap'],
  };

  C['fs-block'] = {
    id: 'fs-block',
    title: 'Filesystem & Block Layer (blk-mq)',
    shortTitle: 'FS / Block',
    layers: ['L4'],
    axis: 'io',
    status: 'draft',
    summary: '파일 오프셋을 디스크 LBA로 바꾸는 파일시스템(ext4/XFS)과 요청(bio)을 멀티큐(blk-mq)로 스케줄링해 드라이버에 넘기는 계층입니다.',
    peers: [
      { label: 'ext4 / XFS / Btrfs / F2FS', id: null },
      { label: 'mq-deadline / BFQ / kyber', id: null },
      { label: 'md / dm-crypt / LVM', id: null },
      { label: 'SPDK (이 계층까지 우회)', id: 'spdk' },
    ],
    pitfalls: [
      'O_DIRECT는 이 계층(L4)을 우회하지 않고 그대로 통과합니다. 이 계층까지 통째로 우회하려면 SPDK 같은 Kernel Bypass가 필요합니다.',
    ],
    todo: [
      '파일 오프셋 -> Extent Tree -> bio -> request -> NVMe SQE 변환 과정 SVG 추가',
      'I/O 병합(merge)과 스케줄러가 지연을 바꾸는 방식 정리',
      '저널링(ext4 JBD2)과 fsync() 메타데이터 플러시 흐름 추가',
    ],
    related: ['buffered-io', 'o-direct', 'spdk', 'dram-nvme'],
  };

  C['dram-nvme'] = {
    id: 'dram-nvme',
    title: '물리 DRAM (PFN) & NVMe SSD (FTL)',
    shortTitle: 'DRAM / NVMe',
    layers: ['L6'],
    axis: 'bridge',
    status: 'draft',
    summary: '모든 커널 자료구조(Page Table, Page Cache)와 유저 버퍼가 공존하는 물리 DRAM과, 자체 FTL 매핑·내부 캐시를 가진 NVMe SSD 최하단 계층입니다.',
    peers: [
      { label: 'HBM / VRAM', id: null },
      { label: 'CXL Memory', id: null },
      { label: 'SATA SSD / HDD', id: null },
    ],
    pitfalls: [
      '호스트 OS가 O_DIRECT로 Page Cache를 우회해도, SSD 내부의 휘발성 DRAM 쓰기 캐시나 SLC 버퍼는 장치 내부에서 계속 동작할 수 있습니다.',
    ],
    todo: [
      '하나의 DRAM 위에서 Page Table, Page Cache, 익명 RAM이 공존하는 배치도 추가',
      'SSD 내부 FTL(L2P 매핑), Garbage Collection, 내부 DRAM/SLC 캐시 동작 정리',
      '전원 차단 시 호스트 fsync와 장치 FUA/Flush 명령의 관계 추가',
    ],
    related: ['page-cache', 'page-table', 'dma-iommu', 'o-direct'],
  };
})(window.LinuxIOStudy.CONCEPTS);

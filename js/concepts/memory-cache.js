window.LinuxIOStudy = window.LinuxIOStudy || { CONCEPTS: {} };

(function (C) {
  function defs(prefix) {
    return (
      '<defs>' +
      '<marker id="' + prefix + '-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--ok)" /></marker>' +
      '<marker id="' + prefix + '-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--warn)" /></marker>' +
      '<marker id="' + prefix + '-err" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--err)" /></marker>' +
      '<marker id="' + prefix + '-mem" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--axis-mem)" /></marker>' +
      '<marker id="' + prefix + '-pri" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--primary)" /></marker>' +
      '</defs>'
    );
  }

  /* -------------------------------------------------------------
   * VMA (vm_area_struct)
   * ----------------------------------------------------------- */
  C['vma'] = {
    id: 'vma',
    title: 'VMA (vm_area_struct · mm_struct)',
    shortTitle: 'VMA',
    zone: 'Kernel Space',
    layers: ['L2'],
    axis: 'mem',
    status: 'done',
    dataUnit: 'Virtual Address Range [vm_start, vm_end) + vm_file',
    summary: '프로세스의 가상 주소 공간(mm_struct) 안에서 코드, 힙, 스택, mmap 파일 구간 각각의 범위·권한·연결 파일을 기록하는 커널 장부입니다.',
    readRole: 'mmap 파일 읽기나 일반 포인터 접근 시 Page Fault가 나면 커널은 먼저 Maple Tree로 VMA를 찾습니다. 유효한 구간이고 읽기 권한이 있으면 vm_ops->fault()(filemap_fault)를 호출해 실제 페이지를 채웁니다.',
    writeRole: '쓰기 Fault가 발생하면 VMA 권한(VM_WRITE)과 공유 여부(VM_SHARED)를 검사합니다. MAP_PRIVATE이면 Copy-on-Write(COW)로 새 익명 프레임을 복사하고, MAP_SHARED이면 Page Cache를 직접 수정·Dirty 추적합니다.',
    internals: [
      'struct mm_struct (프로세스 주소 공간 루트)',
      'Maple Tree로 관리되는 vm_area_struct 목록 (Linux 6.1+)',
      'vm_file, vm_pgoff, vm_flags (VM_READ/WRITE/SHARED)',
      'vm_ops->fault() (파일 백킹 시 filemap_fault 연결)',
    ],
    tools: ['cat /proc/<pid>/maps', 'cat /proc/<pid>/smaps', 'pmap -X <pid>'],
    peers: [
      { label: 'VFS (스토리지 축 동급)', id: 'vfs' },
      { label: 'mmap', id: 'mmap' },
      { label: 'Page Table (실제 PTE)', id: 'page-table' },
    ],
    pitfalls: [
      'VMA는 "접근할 권리가 있는 가상 주소 구간"이고, Page Table(PTE)은 "실제 물리 프레임(PFN)이 연결된 상태"입니다. Demand Paging 때문에 VMA는 있어도 PTE는 아직 비어 있을 수 있습니다.',
      '존재하지 않는 VMA 주소를 건드리면 Page Fault가 정상 복구되지 못하고 SIGSEGV(Segmentation Fault)가 발생합니다.',
    ],
    related: ['mmap', 'vfs', 'page-table', 'page-fault-gup'],
  };

  /* -------------------------------------------------------------
   * Page Table (PTE)
   * ----------------------------------------------------------- */
  C['page-table'] = {
    id: 'page-table',
    title: 'Page Table (PTE)',
    shortTitle: 'Page Table',
    zone: 'Kernel Space',
    layers: ['L3'],
    axis: 'mem',
    status: 'done',
    dataUnit: 'VPN (가상 페이지 번호) -> PFN + 권한/Dirty 비트',
    summary: '프로세스마다 독립적으로 DRAM에 저장되는 주소 변환 지도입니다. 가상 페이지 번호(VPN)를 물리 프레임 번호(PFN)와 접근 권한으로 변환합니다.',
    readRole: 'TLB Miss가 나면 CPU MMU가 CR3부터 다단계 테이블(PGD -> PUD -> PMD -> PTE)을 걸어 물리 PFN을 찾습니다. PTE의 Present=0이면 Page Fault를 발생시켜 OS가 Page Cache나 익명 프레임을 연결하게 합니다.',
    writeRole: '쓰기 접근 시 R/W 권한 비트를 검사하고 하드웨어가 Dirty 비트를 1로 표시합니다. O_DIRECT에서는 커널이 Page Table을 읽어 유저 버퍼의 물리 PFN을 찾아 DMA에 넘깁니다.',
    internals: [
      'CR3 레지스터 (프로세스별 최상위 PGD 물리 주소)',
      '4/5단계 트리: PGD -> P4D -> PUD -> PMD -> PTE',
      'PTE 상태 비트: Present, R/W, User, Accessed, Dirty, NX',
      '공유 프레임: 서로 다른 프로세스 PTE가 동일 PFN 참조 가능',
    ],
    tools: ['cat /proc/<pid>/pagemap', 'perf stat -e dTLB-load-misses', 'smem', 'page-types (kernel tool)'],
    peers: [
      { label: 'IOMMU Page Table (DMA용)', id: 'dma-iommu' },
      { label: 'EPT / NPT (가상머신 2단계)', id: null },
      { label: 'OS Page Cache (같은 L3 높이)', id: 'page-cache' },
    ],
    pitfalls: [
      'Page Table은 CPU 안이 아니라 일반 DRAM에 있습니다. 그래서 TLB Miss가 나면 여러 번 DRAM을 읽어야 해 느립니다.',
      'O_DIRECT를 써도 유저 버퍼는 가상 주소이므로 커널은 반드시 Page Table을 읽어 물리 PFN을 확인합니다.',
    ],
    related: ['tlb', 'vma', 'page-fault-gup', 'page-cache', 'dma-iommu'],
    scenarios: [
      {
        id: 'walk',
        label: '다단계 Walk (VA -> PA)',
        svg:
          '<svg viewBox="0 0 860 286" role="img" aria-label="다단계 Page Table Walk 주소 변환 흐름">' +
          defs('pt') +
          '<rect x="12" y="10" width="836" height="68" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<rect x="12" y="88" width="836" height="122" rx="9" fill="var(--surface)" stroke="var(--border)" />' +
          '<rect x="12" y="220" width="836" height="56" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<g class="svg-node" data-node="va"><rect class="node-box" x="44" y="22" width="480" height="44" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.5" />' +
          '<text x="284" y="49" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">가상 주소 (VA) = [ PGD | PUD | PMD | PTE 색인 ] + [ Offset ]</text></g>' +
          '<g class="svg-node" data-node="cr3"><rect class="node-box" x="564" y="22" width="252" height="44" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.5" />' +
          '<text x="690" y="49" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">CR3 레지스터 (프로세스별 루트)</text></g>' +
          '<g class="svg-node" data-node="pgd"><rect class="node-box" x="44" y="118" width="166" height="64" rx="8" fill="var(--card)" stroke="var(--axis-mem)" stroke-width="1.4" />' +
          '<text x="127" y="146" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">PGD (L4)</text>' +
          '<text x="127" y="167" text-anchor="middle" font-size="12" fill="var(--text-muted)">최상위 디렉터리</text></g>' +
          '<g class="svg-node" data-node="mid"><rect class="node-box" x="256" y="118" width="194" height="64" rx="8" fill="var(--card)" stroke="var(--axis-mem)" stroke-width="1.4" />' +
          '<text x="353" y="146" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">PUD / PMD</text>' +
          '<text x="353" y="167" text-anchor="middle" font-size="12" fill="var(--text-muted)">중간 테이블 (DRAM)</text></g>' +
          '<g class="svg-node" data-node="pte"><rect class="node-box" x="496" y="118" width="320" height="64" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.7" />' +
          '<text x="656" y="145" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">PTE (최종 엔트리)</text>' +
          '<text x="656" y="167" text-anchor="middle" font-size="12" fill="var(--text-muted)">PFN | Present | R/W | Dirty | NX</text></g>' +
          '<g class="svg-node" data-node="pa"><rect class="node-box" x="180" y="229" width="500" height="38" rx="8" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.6" />' +
          '<text x="430" y="253" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">물리 주소 (PA) = [ PFN ] + [ Offset ] (실제 DRAM 접근)</text></g>' +
          '<path class="svg-edge" data-edge="e-cr3" d="M 690 66 L 690 98 L 127 98 L 127 115" fill="none" stroke="var(--primary)" stroke-width="2.4" stroke-linejoin="round" marker-end="url(#pt-pri)" />' +
          '<path class="svg-edge" data-edge="e-p1" d="M 210 150 L 253 150" fill="none" stroke="var(--axis-mem)" stroke-width="2.6" marker-end="url(#pt-mem)" />' +
          '<path class="svg-edge" data-edge="e-p2" d="M 450 150 L 493 150" fill="none" stroke="var(--axis-mem)" stroke-width="2.6" marker-end="url(#pt-mem)" />' +
          '<path class="svg-edge" data-edge="e-pa" d="M 656 182 L 656 226" fill="none" stroke="var(--ok)" stroke-width="3" marker-end="url(#pt-ok)" />' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-bits"><rect x="526" y="191" width="260" height="22" rx="11" fill="var(--ok)" /><text x="656" y="206" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Present=1 -&gt; PFN 결합 + TLB 채움</text></g>' +
          '</svg>',
        steps: [
          { title: '1. 가상 주소 분할 및 CR3 시작', detail: '64비트 VA는 여러 단계 색인과 4KB Offset으로 나뉘며, CR3가 프로세스별 루트 주소를 가리킵니다.', nodes: ['va', 'cr3'], edges: ['e-cr3'], badges: [], symbols: ['CR3', 'VPN', 'Offset'] },
          { title: '2. DRAM 다단계 테이블 순차 탐색', detail: 'TLB Miss가 나면 MMU가 PGD -> PUD -> PMD 순서로 DRAM을 여러 번 읽습니다.', nodes: ['pgd', 'mid'], edges: ['e-p1'], badges: [], symbols: ['PGD', 'PUD', 'PMD'] },
          { title: '3. 최종 PTE 비트·권한 검사', detail: 'PFN과 Present, R/W, Dirty, NX 비트를 확인합니다. Present=0이면 Page Fault 트랩이 발생합니다.', nodes: ['mid', 'pte'], edges: ['e-p2'], badges: [], symbols: ['Present', 'R/W', 'Dirty', 'NX'] },
          { title: '4. 물리 주소 완성 및 TLB 저장', detail: 'PFN + Offset으로 실제 DRAM 주소를 완성하고 다음 접근을 위해 TLB에 채웁니다.', nodes: ['pte', 'pa'], edges: ['e-pa'], badges: ['b-bits'], symbols: ['PA = PFN + Offset'] },
        ],
      },
    ],
  };

  /* -------------------------------------------------------------
   * OS Page Cache / Buffer Cache
   * ----------------------------------------------------------- */
  C['page-cache'] = {
    id: 'page-cache',
    title: 'OS Page Cache / Buffer Cache',
    shortTitle: 'Page Cache',
    zone: 'Kernel Space',
    layers: ['L3'],
    axis: 'io',
    status: 'done',
    dataUnit: '(inode, page index) -> struct folio (DRAM PFN)',
    summary: '디스크 파일 데이터를 DRAM 물리 프레임에 보관하는 OS 전역 공유 캐시입니다. 현대 Linux에서는 블록 메타데이터용 Buffer Cache도 Page Cache에 통합되어 있습니다.',
    readRole: 'filemap_read()나 mmap Fault 시 (inode, offset)으로 XArray를 검색합니다. Hit면 디스크 I/O 없이 반환하고, Miss면 새 folio(PFN)를 할당해 FS·Block 계층에서 DMA로 채운 뒤 Read-Ahead를 수행합니다.',
    writeRole: 'Buffered Write나 mmap 쓰기를 받아 DRAM 프레임을 수정하고 Dirty 상태로 표시합니다. 실제 디스크 쓰기는 dirty_ratio·dirty_expire_centisecs 조건이나 fsync()/msync() 호출 시 비동기 Writeback으로 내려갑니다.',
    internals: [
      'struct address_space (inode마다 연결된 XArray 색인)',
      'struct folio / struct page (Clean, Dirty, Writeback, Uptodate 상태)',
      'LRU 활성·비활성 리스트 및 kswapd 페이지 회수(Eviction)',
      'Buffer Head(메타데이터) 통합 관리',
    ],
    tools: ['free -h (buff/cache)', 'cat /proc/meminfo (Cached, Dirty)', 'cachestat (eBPF)', 'vmtouch / fincore'],
    peers: [
      { label: 'dentry cache (dcache)', id: null },
      { label: 'inode cache (icache)', id: null },
      { label: 'DB Buffer Pool (유저 동급)', id: null },
      { label: 'Page Table (같은 L3 높이)', id: 'page-table' },
    ],
    pitfalls: [
      'TLB와 완전히 다른 계층입니다. TLB는 CPU 내부 SRAM 주소 변환 캐시이고, Page Cache는 DRAM의 파일 내용 캐시입니다.',
      'Linux에서 Page Cache가 DRAM을 많이 점유하는 것은 정상입니다. 필요하면 Clean 페이지부터 즉시 회수해 앱에 내어줍니다.',
      'O_DIRECT를 쓰면 OS Page Cache만 우회하며, dcache/icache 메타데이터 캐시는 계속 사용합니다.',
    ],
    related: ['buffered-io', 'o-direct', 'mmap', 'fs-local', 'page-table'],
    scenarios: [
      {
        id: 'lifecycle',
        label: '조회 · 적재 · 회수',
        svg:
          '<svg viewBox="0 0 860 286" role="img" aria-label="OS Page Cache 조회, 적재, Dirty Writeback, Eviction 흐름">' +
          defs('pc') +
          '<rect x="12" y="10" width="836" height="84" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<rect x="12" y="104" width="836" height="104" rx="9" fill="var(--surface)" stroke="var(--border)" />' +
          '<rect x="12" y="218" width="836" height="58" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<g class="svg-node" data-node="req"><rect class="node-box" x="34" y="26" width="218" height="52" rx="8" fill="var(--card)" stroke="var(--primary)" stroke-width="1.5" />' +
          '<text x="143" y="48" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">파일 요청 (inode, offset)</text>' +
          '<text x="143" y="66" text-anchor="middle" font-size="12" fill="var(--text-muted)">read/write · mmap Fault</text></g>' +
          '<g class="svg-node" data-node="xarray"><rect class="node-box" x="308" y="26" width="224" height="52" rx="8" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="1.6" />' +
          '<text x="420" y="48" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">address_space (XArray)</text>' +
          '<text x="420" y="66" text-anchor="middle" font-size="12" fill="var(--text-muted)">index -&gt; folio(PFN) 색인</text></g>' +
          '<g class="svg-node" data-node="reclaim"><rect class="node-box" x="592" y="26" width="234" height="52" rx="8" fill="var(--err-soft)" stroke="var(--err)" stroke-width="1.5" />' +
          '<text x="709" y="48" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">LRU · 회수 (kswapd)</text>' +
          '<text x="709" y="66" text-anchor="middle" font-size="12" fill="var(--text-muted)">메모리 부족 시 Eviction</text></g>' +
          '<g class="svg-node" data-node="clean"><rect class="node-box" x="150" y="122" width="250" height="68" rx="8" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.5" />' +
          '<text x="275" y="150" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">Clean Folio (PFN 프레임)</text>' +
          '<text x="275" y="171" text-anchor="middle" font-size="12" fill="var(--text-muted)">디스크와 동일 · 즉시 회수 가능</text></g>' +
          '<g class="svg-node" data-node="dirty"><rect class="node-box" x="458" y="122" width="250" height="68" rx="8" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="1.6" />' +
          '<text x="583" y="150" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">Dirty Folio (PFN 프레임)</text>' +
          '<text x="583" y="171" text-anchor="middle" font-size="12" fill="var(--text-muted)">수정됨 · Writeback 후 회수 가능</text></g>' +
          '<g class="svg-node" data-node="nvme"><rect class="node-box" x="150" y="228" width="558" height="38" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.5" />' +
          '<text x="429" y="252" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">NVMe / SSD 스토리지 (영구 원본 블록)</text></g>' +
          '<path class="svg-edge" data-edge="e-find" d="M 252 52 L 305 52" fill="none" stroke="var(--primary)" stroke-width="2.6" marker-end="url(#pc-pri)" />' +
          '<path class="svg-edge" data-edge="e-hit" d="M 380 78 L 310 119" fill="none" stroke="var(--ok)" stroke-width="2.6" marker-end="url(#pc-ok)" />' +
          '<path class="svg-edge" data-edge="e-load" d="M 275 228 L 275 193" fill="none" stroke="var(--ok)" stroke-width="2.8" marker-end="url(#pc-ok)" />' +
          '<path class="svg-edge" data-edge="e-mark" d="M 400 156 L 455 156" fill="none" stroke="var(--warn)" stroke-width="2.6" marker-end="url(#pc-warn)" />' +
          '<path class="svg-edge" data-edge="e-wb" d="M 583 190 L 583 225" fill="none" stroke="var(--warn)" stroke-width="2.8" marker-end="url(#pc-warn)" />' +
          '<path class="svg-edge" data-edge="e-evict" d="M 709 78 L 709 119" fill="none" stroke="var(--err)" stroke-width="2.4" stroke-dasharray="5 3" marker-end="url(#pc-err)" />' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-miss"><rect x="190" y="198" width="170" height="22" rx="11" fill="var(--ok)" /><text x="275" y="213" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Miss 시 디스크 DMA 로드</text></g>' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-evict"><rect x="614" y="92" width="190" height="22" rx="11" fill="var(--err)" /><text x="709" y="107" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Eviction (+TLB Shootdown)</text></g>' +
          '</svg>',
        steps: [
          { title: '1. (inode, offset)으로 XArray 검색', detail: '각 파일 address_space의 XArray에서 페이지 인덱스를 조회합니다.', nodes: ['req', 'xarray'], edges: ['e-find'], badges: [], symbols: ['struct address_space', 'XArray'] },
          { title: '2. Hit면 Clean 반환, Miss면 DMA 적재', detail: 'DRAM에 있으면 즉시 쓰고, 없으면 새 물리 프레임(PFN)을 할당해 NVMe에서 DMA로 읽습니다.', nodes: ['xarray', 'clean', 'nvme'], edges: ['e-hit', 'e-load'], badges: ['b-miss'], symbols: ['Cache Hit', 'Clean Folio'] },
          { title: '3. 쓰기 발생 시 Dirty 전환 및 Writeback', detail: '쓰기가 발생하면 Dirty로 표시되고 Flusher나 fsync()가 NVMe로 내려쓴 뒤 Clean으로 돌아옵니다.', nodes: ['clean', 'dirty', 'nvme'], edges: ['e-mark', 'e-wb'], badges: [], symbols: ['Dirty Folio', 'Writeback'] },
          { title: '4. 메모리 부족 시 LRU 회수 (Eviction)', detail: 'kswapd가 오래 안 쓴 Clean Page Cache를 비우며, mmap 중이었다면 PTE 삭제와 TLB Shootdown이 함께 일어납니다.', nodes: ['reclaim', 'clean', 'dirty'], edges: ['e-evict'], badges: ['b-evict'], symbols: ['kswapd', 'LRU'] },
        ],
      },
    ],
  };

  /* -------------------------------------------------------------
   * Page Fault Handler & GUP (pin_user_pages)
   * ----------------------------------------------------------- */
  C['page-fault-gup'] = {
    id: 'page-fault-gup',
    title: 'Page Fault · GUP (pin_user_pages) · kswapd',
    shortTitle: 'Fault / GUP',
    zone: 'Kernel Space',
    layers: ['L4'],
    axis: 'mem',
    status: 'done',
    dataUnit: 'Fault Vector / User VA -> Pinned struct page[]',
    summary: 'PTE=0 예외를 처리하는 Page Fault 핸들러와, O_DIRECT DMA 동안 유저 버퍼 물리 프레임을 스왑·이동에서 고정하는 GUP(Get User Pages) 계층입니다.',
    readRole: 'mmap 첫 접근 시 Minor Fault(캐시 히트) 또는 Major Fault(디스크 읽기)를 처리해 PTE를 채웁니다. O_DIRECT Read에서는 NVMe DMA가 안전하게 유저 버퍼에 쓸 수 있도록 pin_user_pages()로 페이지를 고정하고 완료 후 dirty 표시·해제합니다.',
    writeRole: 'mmap 쓰기 Fault 시 권한 확인 및 Dirty/COW 처리를 수행합니다. O_DIRECT Write에서는 유저 버퍼 페이지를 고정한 채 bio에 직접 첨부하여 장치 DMA가 읽도록 넘깁니다.',
    internals: [
      'handle_mm_fault() -> filemap_fault() (Minor / Major 분기)',
      'pin_user_pages() / unpin_user_pages() (DMA 장기 고정)',
      'bio_iov_iter_get_pages() (O_DIRECT 버퍼 -> bio vec 변환)',
      'kswapd / direct reclaim (압박 시 비고정 페이지 회수)',
    ],
    tools: ['perf stat -e minor-faults,major-faults', 'vmstat 1 (si/so)', '/usr/bin/time -v', 'bpftrace handle_mm_fault'],
    peers: [
      { label: 'Buddy / Slab 메모리 할당자', id: null },
      { label: 'FS / Block (L4 스토리지 축 동급)', id: 'fs-local' },
      { label: 'O_DIRECT', id: 'o-direct' },
    ],
    pitfalls: [
      'O_DIRECT 시 GUP Pin 없이 DMA를 돌리면 커널이 해당 물리 프레임을 이동·재할당해 엉뚱한 메모리가 손상됩니다.',
      'io_uring의 Registered Buffers(Fixed Buffer)를 사용하면 매 I/O마다 GUP Pin/Unpin을 반복하는 CPU 비용을 아낄 수 있습니다.',
    ],
    related: ['page-table', 'o-direct', 'mmap', 'bio'],
  };

  /* -------------------------------------------------------------
   * TLB & TLB Shootdown
   * ----------------------------------------------------------- */
  C['tlb'] = {
    id: 'tlb',
    title: 'CPU MMU · TLB · L1~L3 Cache',
    shortTitle: 'TLB / MMU',
    zone: 'Hardware',
    layers: ['L5'],
    axis: 'mem',
    status: 'done',
    dataUnit: 'VA -> PA 변환 캐시 (SRAM) / 64B 캐시라인',
    summary: 'CPU 실리콘 내부의 주소 변환 엔진(MMU)과 초고속 SRAM 캐시(TLB, L1~L3)입니다. 멀티코어에서 매핑을 지울 때 IPI로 다른 코어 TLB를 비우는 것이 TLB Shootdown입니다.',
    readRole: '모든 메모리·mmap 포인터 읽기는 먼저 TLB에서 VA -> PFN을 찾습니다(Hit 시 ~1ns). 미스 시 MMU가 DRAM의 Page Table을 탐색해 TLB를 채우고, 실제 데이터는 L1/L2/L3 캐시 -> DRAM 순으로 읽습니다.',
    writeRole: '쓰기 명령 시 TLB가 쓰기 권한을 확인하고, 매핑이 해제·변경(munmap, Eviction, O_DIRECT invalidate)될 때 커널이 IPI 인터럽트를 보내 모든 코어의 옛 TLB 엔트리를 invlpg로 제거합니다.',
    internals: [
      'L1 DTLB / ITLB + L2 STLB (PCID/ASID로 문맥 전환 보존)',
      'Hardware Page Table Walker (TLB Miss 시 DRAM 자동 탐색)',
      'L1/L2/L3 CPU Data Cache (TLB와 동급의 데이터 캐시)',
      'TLB Shootdown (IPI + invlpg + ACK 대기)',
    ],
    tools: ['perf stat -e dTLB-loads,dTLB-load-misses', 'perf stat -e cache-misses', 'cat /proc/interrupts (TLB shootdowns)'],
    peers: [
      { label: 'L1 / L2 / L3 CPU Cache', id: null },
      { label: 'IOTLB (IOMMU용 TLB)', id: 'dma-iommu' },
      { label: 'BTB / µop Cache', id: null },
    ],
    pitfalls: [
      'TLB는 L1/L2/L3 CPU Cache와 1:1 동급이며, OS Page Cache(DRAM)와는 완전히 다른 계층입니다.',
      'Hugepage(2MB/1GB)를 사용하면 동일한 TLB 엔트리 수로 훨씬 넓은 주소 범위를 덮어 TLB Miss를 줄일 수 있습니다.',
    ],
    related: ['page-table', 'page-cache', 'mmap', 'dma-iommu', 'dram'],
    scenarios: [
      {
        id: 'paths',
        label: '주소 변환 4경로',
        svg:
          '<svg viewBox="0 0 860 286" role="img" aria-label="TLB Hit, PT Walk, Minor Fault, Major Fault 4경로">' +
          defs('tlb-p') +
          '<rect x="12" y="10" width="218" height="266" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<text x="24" y="29" font-size="12" font-weight="700" fill="var(--text-muted)">CPU / MMU</text>' +
          '<rect x="242" y="10" width="460" height="266" rx="9" fill="var(--surface)" stroke="var(--border)" />' +
          '<text x="256" y="29" font-size="12" font-weight="700" fill="var(--text-muted)">DRAM (커널 &amp; 물리 프레임)</text>' +
          '<rect x="714" y="10" width="134" height="266" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<text x="726" y="29" font-size="12" font-weight="700" fill="var(--text-muted)">스토리지</text>' +
          '<g class="svg-node" data-node="cpu"><rect class="node-box" x="26" y="42" width="190" height="46" rx="8" fill="var(--card)" stroke="var(--border-strong)" stroke-width="1.4" />' +
          '<text x="121" y="69" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">CPU: VA 접근 (*p)</text></g>' +
          '<g class="svg-node" data-node="tlb"><rect class="node-box" x="26" y="114" width="190" height="62" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.6" />' +
          '<text x="121" y="140" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">TLB (SRAM)</text>' +
          '<text x="121" y="160" text-anchor="middle" font-size="12" fill="var(--text-muted)">VA -&gt; PFN 캐시</text></g>' +
          '<g class="svg-node" data-node="pt"><rect class="node-box" x="262" y="42" width="194" height="72" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.5" />' +
          '<text x="359" y="72" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">Page Table (PTE)</text>' +
          '<text x="359" y="94" text-anchor="middle" font-size="12" fill="var(--text-muted)">VPN -&gt; PFN 지도</text></g>' +
          '<g class="svg-node" data-node="pcache"><rect class="node-box" x="490" y="42" width="194" height="72" rx="8" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="1.5" />' +
          '<text x="587" y="72" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">OS Page Cache</text>' +
          '<text x="587" y="94" text-anchor="middle" font-size="12" fill="var(--text-muted)">(inode, offset) -&gt; PFN</text></g>' +
          '<g class="svg-node" data-node="ram"><rect class="node-box" x="262" y="198" width="422" height="58" rx="8" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.5" />' +
          '<text x="473" y="232" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">물리 RAM 프레임 (PFN) · 실제 데이터</text></g>' +
          '<g class="svg-node" data-node="nvme"><rect class="node-box" x="726" y="114" width="110" height="142" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.5" />' +
          '<text x="781" y="180" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">NVMe</text>' +
          '<text x="781" y="201" text-anchor="middle" font-size="12" fill="var(--text-muted)">디스크</text></g>' +
          '<path class="svg-edge" data-edge="e-cpu" d="M 121 88 L 121 111" fill="none" stroke="var(--primary)" stroke-width="2.4" marker-end="url(#tlb-p-pri)" />' +
          '<path class="svg-edge" data-edge="e-hit" d="M 121 176 L 121 227 L 259 227" fill="none" stroke="var(--ok)" stroke-width="3" stroke-linejoin="round" marker-end="url(#tlb-p-ok)" />' +
          '<path class="svg-edge" data-edge="e-miss" d="M 216 145 L 296 145 L 296 117" fill="none" stroke="var(--axis-mem)" stroke-width="2.4" stroke-linejoin="round" marker-end="url(#tlb-p-mem)" />' +
          '<path class="svg-edge" data-edge="e-ptram" d="M 386 114 L 386 195" fill="none" stroke="var(--axis-mem)" stroke-width="2.4" marker-end="url(#tlb-p-mem)" />' +
          '<path class="svg-edge" data-edge="e-fault" d="M 456 78 L 487 78" fill="none" stroke="var(--err)" stroke-width="2.4" marker-end="url(#tlb-p-err)" />' +
          '<path class="svg-edge" data-edge="e-minor" d="M 587 114 L 587 195" fill="none" stroke="var(--warn)" stroke-width="2.6" marker-end="url(#tlb-p-warn)" />' +
          '<path class="svg-edge" data-edge="e-major" d="M 684 78 L 781 78 L 781 111" fill="none" stroke="var(--err)" stroke-width="2.6" stroke-linejoin="round" marker-end="url(#tlb-p-err)" />' +
          '<path class="svg-edge" data-edge="e-dma" d="M 726 227 L 687 227" fill="none" stroke="var(--warn)" stroke-width="3" marker-end="url(#tlb-p-warn)" />' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-hit"><rect x="44" y="216" width="154" height="22" rx="11" fill="var(--ok)" /><text x="121" y="231" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">TLB Hit (~1ns)</text></g>' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-walk"><rect x="316" y="146" width="140" height="22" rx="11" fill="var(--axis-mem)" /><text x="386" y="161" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">PTE=1 (Walk 성공)</text></g>' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-minor"><rect x="514" y="146" width="146" height="22" rx="11" fill="var(--warn)" /><text x="587" y="161" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Minor Fault (히트)</text></g>' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-major"><rect x="706" y="48" width="138" height="22" rx="11" fill="var(--err)" /><text x="775" y="63" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Major Fault (DMA)</text></g>' +
          '</svg>',
        steps: [
          { title: '1. CPU가 가상 주소(VA)를 TLB에 조회', detail: '모든 메모리 접근(*p)은 가장 먼저 MMU 내부 TLB를 확인합니다.', nodes: ['cpu', 'tlb'], edges: ['e-cpu'], badges: [], symbols: ['VA', 'MMU'] },
          { title: '2. TLB Hit: ~1ns 물리 RAM 직행', detail: 'Page Table, 커널, 디스크를 거치지 않고 곧바로 물리 RAM에 접근합니다.', nodes: ['tlb', 'ram'], edges: ['e-hit'], badges: ['b-hit'], symbols: ['TLB Hit'] },
          { title: '3. TLB Miss -> Page Table Walk', detail: 'MMU가 DRAM의 Page Table을 읽어 PFN을 얻고 TLB를 채웁니다.', nodes: ['tlb', 'pt', 'ram'], edges: ['e-miss', 'e-ptram'], badges: ['b-walk'], symbols: ['TLB Miss', 'Page Walk'] },
          { title: '4. PTE=0 -> Minor Fault (캐시 히트)', detail: 'Page Cache에 이미 페이지가 있어 디스크 I/O 없이 PTE만 연결합니다.', nodes: ['pt', 'pcache', 'ram'], edges: ['e-fault', 'e-minor'], badges: ['b-minor'], symbols: ['Minor Fault'] },
          { title: '5. Page Cache Miss -> Major Fault (DMA)', detail: 'NVMe에서 새 프레임을 읽어온 뒤 Page Cache 등록 -> PTE 연결 -> TLB 채움을 완료합니다.', nodes: ['pt', 'pcache', 'nvme', 'ram'], edges: ['e-fault', 'e-major', 'e-dma'], badges: ['b-major'], symbols: ['Major Fault'] },
        ],
      },
      {
        id: 'shootdown',
        label: 'TLB Shootdown',
        svg:
          '<svg viewBox="0 0 860 286" role="img" aria-label="멀티코어 TLB Shootdown 연쇄 흐름">' +
          defs('tlb-s') +
          '<rect x="12" y="10" width="836" height="266" rx="9" fill="var(--surface)" stroke="var(--border)" />' +
          '<text x="28" y="34" font-size="13" font-weight="700" fill="var(--text)">Page Cache 무효화 · munmap 시 멀티코어 TLB 동기화 (IPI Shootdown)</text>' +
          '<g class="svg-node" data-node="s1"><rect class="node-box" x="28" y="72" width="184" height="114" rx="8" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="1.5" />' +
          '<text x="120" y="104" text-anchor="middle" font-size="13" font-weight="700" fill="var(--warn)">① Page Cache 무효화</text>' +
          '<text x="120" y="132" text-anchor="middle" font-size="12" fill="var(--text)">Core 0에서 Eviction</text>' +
          '<text x="120" y="153" text-anchor="middle" font-size="12" fill="var(--text-muted)">munmap / O_DIRECT</text></g>' +
          '<g class="svg-node" data-node="s2"><rect class="node-box" x="236" y="72" width="184" height="114" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.5" />' +
          '<text x="328" y="104" text-anchor="middle" font-size="13" font-weight="700" fill="var(--axis-mem)">② PTE 삭제</text>' +
          '<text x="328" y="132" text-anchor="middle" font-size="12" fill="var(--text)">DRAM Page Table</text>' +
          '<text x="328" y="153" text-anchor="middle" font-size="12" fill="var(--text-muted)">Present = 0 변경</text></g>' +
          '<g class="svg-node" data-node="s3"><rect class="node-box" x="444" y="72" width="184" height="114" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.5" />' +
          '<text x="536" y="104" text-anchor="middle" font-size="13" font-weight="700" fill="var(--primary)">③ 타 코어 TLB 잔존</text>' +
          '<text x="536" y="132" text-anchor="middle" font-size="12" fill="var(--text)">Core 1~N 내부에</text>' +
          '<text x="536" y="153" text-anchor="middle" font-size="12" fill="var(--text-muted)">옛 VA-&gt;PFN 사본 존재</text></g>' +
          '<g class="svg-node" data-node="s4"><rect class="node-box" x="652" y="72" width="180" height="114" rx="8" fill="var(--err-soft)" stroke="var(--err)" stroke-width="1.6" />' +
          '<text x="742" y="104" text-anchor="middle" font-size="13" font-weight="700" fill="var(--err)">④ IPI -&gt; invlpg</text>' +
          '<text x="742" y="132" text-anchor="middle" font-size="12" fill="var(--text)">모든 코어 인터럽트</text>' +
          '<text x="742" y="153" text-anchor="middle" font-size="12" fill="var(--text-muted)">ACK 대기 (지연↑)</text></g>' +
          '<path class="svg-edge" data-edge="e12" d="M 212 129 L 233 129" fill="none" stroke="var(--warn)" stroke-width="2.6" marker-end="url(#tlb-s-warn)" />' +
          '<path class="svg-edge" data-edge="e23" d="M 420 129 L 441 129" fill="none" stroke="var(--axis-mem)" stroke-width="2.6" marker-end="url(#tlb-s-mem)" />' +
          '<path class="svg-edge" data-edge="e34" d="M 628 129 L 649 129" fill="none" stroke="var(--err)" stroke-width="2.8" marker-end="url(#tlb-s-err)" />' +
          '<rect x="28" y="212" width="804" height="44" rx="8" fill="var(--card)" stroke="var(--border)" />' +
          '<text x="430" y="239" text-anchor="middle" font-size="12.5" fill="var(--text-muted)">핵심 이유: 각 CPU 코어의 TLB는 하드웨어 자동 일관성이 없어 OS가 IPI 인터럽트를 직접 보내 비워야 합니다.</text>' +
          '</svg>',
        steps: [
          { title: '1. Core 0에서 Page Cache 무효화 발생', detail: 'Eviction, munmap(), O_DIRECT 전후 Invalidate 등으로 매핑이 더 이상 유효하지 않게 됩니다.', nodes: ['s1'], edges: [], badges: [], symbols: ['munmap()', 'eviction'] },
          { title: '2. DRAM의 Page Table(PTE) 삭제', detail: 'PTE를 Present=0으로 바꾸지만 다른 코어 TLB에 남은 사본은 자동으로 지워지지 않습니다.', nodes: ['s1', 's2'], edges: ['e12'], badges: [], symbols: ['Present=0'] },
          { title: '3. 다른 코어 TLB에 옛 매핑 잔존', detail: 'Core 1~N이 옛 엔트리로 재할당된 물리 프레임을 건드리면 메모리 손상 위험이 있습니다.', nodes: ['s2', 's3'], edges: ['e23'], badges: [], symbols: ['Stale TLB'] },
          { title: '4. IPI 인터럽트 및 invlpg (TLB Shootdown)', detail: '모든 관련 코어에 IPI를 보내 invlpg로 TLB를 비우고 ACK를 기다립니다.', nodes: ['s3', 's4'], edges: ['e34'], badges: [], symbols: ['IPI', 'invlpg'] },
        ],
      },
    ],
  };
})(window.LinuxIOStudy.CONCEPTS);

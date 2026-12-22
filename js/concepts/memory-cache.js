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
      '<marker id="' + prefix + '-mut" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse"><path d="M1 1.5 L8.5 5 L1 8.5 z" fill="var(--text-muted)" /></marker>' +
      '</defs>'
    );
  }

  /* -------------------------------------------------------------
   * 6. OS Page Cache
   * ----------------------------------------------------------- */
  C['page-cache'] = {
    id: 'page-cache',
    title: 'OS Page Cache',
    shortTitle: 'Page Cache',
    layers: ['L3'],
    axis: 'io',
    status: 'done',
    summary: '디스크 파일 데이터를 DRAM 물리 프레임에 보관하는 OS 전역 캐시입니다. (inode, 파일 오프셋)으로 조회하며 CPU의 TLB와는 계층이 완전히 다릅니다.',
    peers: [
      { label: 'dentry cache (dcache)', id: null },
      { label: 'inode cache (icache)', id: null },
      { label: 'Buffer Cache (현대 커널 통합)', id: null },
      { label: 'DB Buffer Pool (유저 동급)', id: null },
      { label: 'Page Table (같은 L3 높이)', id: 'page-table' },
    ],
    pitfalls: [
      'TLB와 이름이 비슷해 보이지만 완전히 다릅니다. TLB는 CPU 내부 SRAM의 주소 변환 캐시이고, Page Cache는 DRAM의 디스크 파일 내용 캐시입니다.',
      'Linux는 free 명령의 "available" 메모리에 회수 가능한 Clean Page Cache를 포함합니다. 캐시가 DRAM을 많이 쓰는 것은 정상적인 성능 최적화입니다.',
      'O_DIRECT를 쓰면 OS Page Cache만 우회합니다. 파일 경로나 메타데이터 캐시(dcache, icache)는 여전히 사용합니다.',
    ],
    related: ['buffered-io', 'mmap', 'o-direct', 'page-table', 'tlb'],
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
          '<text x="275" y="171" text-anchor="middle" font-size="12" fill="var(--text-muted)">디스크와 내용 동일 · 즉시 회수 가능</text></g>' +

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
          {
            title: '1. (inode, offset)으로 XArray 검색',
            detail: '커널은 각 파일의 address_space 안에 있는 XArray 자료구조에서 페이지 인덱스를 찾습니다. Page Cache는 모든 프로세스가 공유하는 OS 전역 캐시입니다.',
            nodes: ['req', 'xarray'],
            edges: ['e-find'],
            badges: [],
            symbols: ['struct address_space', 'XArray', 'struct folio'],
          },
          {
            title: '2. Hit면 Clean Folio 반환, Miss면 DMA 적재',
            detail: '이미 DRAM에 올라와 있으면 디스크를 건드리지 않습니다. 없으면 새 물리 프레임(PFN)을 할당해 NVMe에서 DMA로 읽어 Clean 상태로 등록합니다.',
            nodes: ['xarray', 'clean', 'nvme'],
            edges: ['e-hit', 'e-load'],
            badges: ['b-miss'],
            symbols: ['Cache Hit', 'Cache Miss', 'Clean Folio'],
          },
          {
            title: '3. 쓰기 발생 시 Dirty 전환 및 Writeback',
            detail: 'write()나 mmap 쓰기가 일어나면 프레임이 Dirty로 바뀝니다. 이후 Flusher나 fsync()가 NVMe로 내려쓴 뒤 다시 Clean으로 돌아옵니다.',
            nodes: ['clean', 'dirty', 'nvme'],
            edges: ['e-mark', 'e-wb'],
            badges: [],
            symbols: ['Dirty Folio', 'Writeback', 'fsync()'],
          },
          {
            title: '4. 메모리 부족 시 LRU 회수 (Eviction)',
            detail: '가용 DRAM이 줄면 kswapd가 오래 안 쓴 Clean Page Cache를 먼저 비웁니다. 만약 그 프레임이 mmap 중이었다면 PTE 삭제와 TLB Shootdown이 연쇄 발생합니다.',
            nodes: ['reclaim', 'clean', 'dirty'],
            edges: ['e-evict'],
            badges: ['b-evict'],
            symbols: ['kswapd', 'LRU', 'rmap unmap'],
          },
        ],
      },
    ],
  };

  /* -------------------------------------------------------------
   * 7. Page Table (PTE)
   * ----------------------------------------------------------- */
  C['page-table'] = {
    id: 'page-table',
    title: 'Page Table (PTE)',
    shortTitle: 'Page Table',
    layers: ['L3'],
    axis: 'mem',
    status: 'done',
    summary: '프로세스마다 독립적으로 DRAM에 저장되는 주소 변환 지도입니다. 가상 페이지 번호(VPN)를 물리 프레임 번호(PFN)와 접근 권한으로 바꿉니다.',
    peers: [
      { label: 'IOMMU Page Table (DMA용)', id: 'dma-iommu' },
      { label: 'EPT / NPT (가상머신 2단계)', id: null },
      { label: 'OS Page Cache (같은 L3 높이)', id: 'page-cache' },
    ],
    pitfalls: [
      'Page Table은 CPU 안이 아니라 일반 DRAM에 존재합니다. 그래서 TLB Miss가 나면 4단계(PGD/P4D/PUD/PMD/PTE) 메모리를 여러 번 읽어야 해 느려집니다.',
      '동일한 물리 프레임(PFN)이라도 여러 프로세스의 Page Table이 서로 다른 가상 주소(VA)로 가리킬 수 있습니다(공유 라이브러리, mmap MAP_SHARED).',
      'O_DIRECT를 써도 유저 버퍼는 가상 주소이므로 커널은 반드시 Page Table을 읽어 물리 PFN을 알아낸 뒤 DMA에 넘깁니다.',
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
          {
            title: '1. 가상 주소 분할 및 CR3 시작',
            detail: '64비트 가상 주소는 여러 단계의 색인과 페이지 내 오프셋(4KB 기준 하위 12비트)으로 나뉩니다. 컨텍스트 스위칭 때 CR3 레지스터가 바뀌어 프로세스별 격리가 유지됩니다.',
            nodes: ['va', 'cr3'],
            edges: ['e-cr3'],
            badges: [],
            symbols: ['CR3', 'VPN', 'Offset (12bit)'],
          },
          {
            title: '2. DRAM 다단계 테이블 순차 탐색 (Walk)',
            detail: 'TLB Miss가 나면 CPU MMU 하드웨어가 PGD -> PUD -> PMD 순서로 DRAM을 최대 4회(5단계 페이징 시 5회) 읽으며 내려갑니다.',
            nodes: ['pgd', 'mid'],
            edges: ['e-p1'],
            badges: [],
            symbols: ['PGD', 'PUD', 'PMD', 'Page Walk'],
          },
          {
            title: '3. 최종 PTE에서 비트 및 권한 검사',
            detail: 'PTE에는 물리 프레임 번호(PFN)와 함께 Present, 읽기/쓰기(R/W), Dirty, 실행 금지(NX) 비트가 들어 있습니다. Present=0이면 Page Fault 트랩이 발생합니다.',
            nodes: ['mid', 'pte'],
            edges: ['e-p2'],
            badges: [],
            symbols: ['Present=1/0', 'R/W', 'Dirty', 'NX'],
          },
          {
            title: '4. 물리 주소(PA) 완성 및 TLB 저장',
            detail: 'PFN과 원래 Offset을 이어 붙여 실제 DRAM 물리 주소를 만들고, 방금 찾은 VA -> PFN 매핑을 다음 접근을 위해 CPU TLB에 저장합니다.',
            nodes: ['pte', 'pa'],
            edges: ['e-pa'],
            badges: ['b-bits'],
            symbols: ['PA = PFN + Offset', 'TLB Fill'],
          },
        ],
      },
    ],
  };

  /* -------------------------------------------------------------
   * 8. TLB & TLB Shootdown
   * ----------------------------------------------------------- */
  C['tlb'] = {
    id: 'tlb',
    title: 'TLB & TLB Shootdown',
    shortTitle: 'TLB',
    layers: ['L5'],
    axis: 'mem',
    status: 'done',
    summary: 'CPU MMU 내부 초고속 SRAM 캐시로, 최근 Page Table 변환 결과(VA -> PFN)를 기억합니다. 멀티코어에서 매핑을 지울 때 IPI로 다른 코어의 TLB를 비우는 것이 TLB Shootdown입니다.',
    peers: [
      { label: 'L1 / L2 / L3 CPU Cache', id: null },
      { label: 'IOTLB (IOMMU용 TLB)', id: 'dma-iommu' },
      { label: 'BTB / µop Cache', id: null },
    ],
    pitfalls: [
      'TLB는 L1/L2/L3 CPU Cache와 완벽한 동급입니다. L1~L3가 "데이터 바이트"를 캐싱한다면 TLB는 "주소 변환 결과"를 캐싱합니다.',
      'OS Page Cache는 DRAM 소프트웨어 캐시이고, TLB는 CPU 실리콘 내부 하드웨어 캐시입니다. 이름은 비슷해도 층위가 다릅니다.',
      'Hugepage(2MB/1GB)를 쓰면 같은 TLB 엔트리 수로 훨씬 넓은 메모리를 덮을 수 있어 TLB Miss가 크게 줄어듭니다.',
    ],
    related: ['page-table', 'page-cache', 'mmap', 'dma-iommu'],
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
          {
            title: '1. CPU가 가상 주소(VA)를 TLB에 조회',
            detail: '모든 메모리 접근(*p)은 가장 먼저 MMU 내부의 초고속 SRAM 캐시인 TLB를 확인합니다.',
            nodes: ['cpu', 'tlb'],
            edges: ['e-cpu'],
            badges: [],
            symbols: ['VA', 'MMU', 'TLB Lookup'],
          },
          {
            title: '2. TLB Hit: ~1ns 물리 RAM 직행',
            detail: '가장 빠른 경로입니다. Page Table도, OS 커널도, 디스크도 거치지 않고 곧장 물리 RAM 프레임(PFN)에 접근합니다.',
            nodes: ['tlb', 'ram'],
            edges: ['e-hit'],
            badges: ['b-hit'],
            symbols: ['TLB Hit', '~1 cycle'],
          },
          {
            title: '3. TLB Miss -> Page Table Walk (PTE=1)',
            detail: 'TLB에 없으면 하드웨어 MMU가 DRAM의 Page Table을 탐색합니다. PTE가 유효(Present=1)하면 PFN으로 RAM에 접근하고 TLB를 채웁니다.',
            nodes: ['tlb', 'pt', 'ram'],
            edges: ['e-miss', 'e-ptram'],
            badges: ['b-walk'],
            symbols: ['TLB Miss', 'Page Table Walk'],
          },
          {
            title: '4. PTE=0 -> Minor Page Fault (캐시 히트)',
            detail: 'PTE가 비어 있어 OS가 개입했는데 Page Cache에 이미 해당 파일 페이지가 올라와 있다면, 디스크 I/O 없이 PTE만 연결해 줍니다.',
            nodes: ['pt', 'pcache', 'ram'],
            edges: ['e-fault', 'e-minor'],
            badges: ['b-minor'],
            symbols: ['Minor Fault', 'No Disk I/O'],
          },
          {
            title: '5. Page Cache Miss -> Major Page Fault (DMA)',
            detail: '가장 느린 경로입니다. Page Cache에도 없어서 NVMe에서 DMA로 새 PFN을 읽어온 뒤 Page Cache 등록 -> PTE 연결 -> TLB 채움을 순서대로 마칩니다.',
            nodes: ['pt', 'pcache', 'nvme', 'ram'],
            edges: ['e-fault', 'e-major', 'e-dma'],
            badges: ['b-major'],
            symbols: ['Major Fault', 'NVMe DMA'],
          },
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
          '<text x="430" y="239" text-anchor="middle" font-size="12.5" fill="var(--text-muted)">핵심 이유: 각 CPU 코어의 TLB는 하드웨어적으로 자동 캐시 일관성이 유지되지 않아, OS가 IPI를 직접 보내 비워야 합니다.</text>' +
          '</svg>',
        steps: [
          {
            title: '1. Core 0에서 Page Cache 무효화 발생',
            detail: '메모리 회수(Eviction), munmap(), mprotect(), 또는 O_DIRECT 전후 Invalidate가 발생하면 해당 물리 프레임을 더 이상 가리키면 안 됩니다.',
            nodes: ['s1'],
            edges: [],
            badges: [],
            symbols: ['munmap()', 'eviction', 'invalidate'],
          },
          {
            title: '2. DRAM의 Page Table(PTE) 삭제',
            detail: '커널이 DRAM에 있는 Page Table 엔트리를 Present=0으로 바꿉니다. 그러나 이미 다른 코어의 TLB에 복사된 값은 저절로 지워지지 않습니다.',
            nodes: ['s1', 's2'],
            edges: ['e12'],
            badges: [],
            symbols: ['Present=0', 'ptep_clear_flush()'],
          },
          {
            title: '3. 다른 코어 TLB에 옛 매핑이 남아 있는 위험',
            detail: 'Core 1~N이 옛 TLB 엔트리로 이미 해제·재할당된 물리 프레임(PFN)을 읽고 쓰면 보안 침해와 메모리 손상이 생깁니다.',
            nodes: ['s2', 's3'],
            edges: ['e23'],
            badges: [],
            symbols: ['Stale TLB Entry', 'Use-after-free'],
          },
          {
            title: '4. IPI 인터럽트 및 invlpg (TLB Shootdown)',
            detail: 'Core 0이 해당 프로세스를 실행 중인 다른 모든 코어에 IPI 인터럽트를 보내 invlpg로 TLB를 비우고 ACK를 받을 때까지 기다립니다. 코어 수가 많을수록 비싼 연산입니다.',
            nodes: ['s3', 's4'],
            edges: ['e34'],
            badges: [],
            symbols: ['IPI', 'invlpg', 'flush_tlb_mm_range()'],
          },
        ],
      },
    ],
  };
})(window.LinuxIOStudy.CONCEPTS);

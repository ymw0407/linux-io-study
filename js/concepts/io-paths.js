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
   * 1. Buffered I/O (POSIX read / write)
   * ----------------------------------------------------------- */
  C['buffered-io'] = {
    id: 'buffered-io',
    title: 'POSIX read() / write() (Buffered I/O)',
    shortTitle: 'Buffered I/O',
    zone: 'User Space',
    layers: ['L1', 'L3'],
    axis: 'io',
    status: 'done',
    dataUnit: 'fd + user buffer + len -> VFS Byte Range',
    summary: 'OS Page Cache를 중간에 두고 동작하는 Linux의 기본 파일 읽기·쓰기 경로입니다. 캐시 히트와 Read-Ahead에 강하지만 유저·커널 간 CPU 복사가 발생합니다.',
    readRole: '앱이 read(fd, buf, len)를 호출하면 VFS가 Page Cache를 먼저 조회합니다. 캐시에 있으면 디스크 없이 즉시 copy_to_user()로 복사하고, 없으면 하위 FS·Block 계층에서 DMA로 Page Cache에 올린 뒤 유저 버퍼로 다시 복사합니다.',
    writeRole: '앱이 write(fd, buf, len)를 호출하면 유저 버퍼 내용을 Page Cache로 복사(copy_from_user)하고 Dirty 표시 후 즉시 반환합니다. 실제 디스크 기록은 백그라운드 Writeback 스레드나 fsync() 호출 시 비동기 DMA로 일어납니다.',
    internals: [
      'sys_read() / vfs_read() -> filemap_read()',
      'sys_write() / vfs_write() -> generic_perform_write()',
      'copy_to_user() / copy_from_user() (2차 CPU 복사)',
      'Read-Ahead (page_cache_ra_order()) · Dirty Page Writeback',
    ],
    tools: ['strace -T -e read,write', 'perf trace', 'vmstat 1', 'cachestat (eBPF)'],
    peers: [
      { label: 'pread() / pwrite()', id: null },
      { label: 'readv() / writev()', id: null },
      { label: 'O_DIRECT', id: 'o-direct' },
      { label: 'mmap (파일 매핑)', id: 'mmap' },
      { label: 'io_uring', id: 'io-uring' },
    ],
    pitfalls: [
      'write() 반환은 디스크 저장 완료가 아니라 Page Cache 복사 완료를 뜻합니다. 전원 차단 안전성을 보장하려면 fsync() 또는 O_SYNC가 필요합니다.',
      '메모리가 User Buffer와 Page Cache 양쪽에 이중으로 잡히므로(Double Buffering), 대용량 순차 읽기나 자체 캐시를 쓰는 DB에서는 메모리가 낭비됩니다.',
      '파일을 처음 읽을 때 OS는 Read-Ahead로 요청 범위보다 더 많은 블록을 미리 Page Cache에 올려둡니다.',
    ],
    related: ['vfs', 'page-cache', 'o-direct', 'mmap', 'fs-local'],
    scenarios: [
      {
        id: 'read',
        label: 'Read 경로',
        svg:
          '<svg viewBox="0 0 860 286" role="img" aria-label="Buffered Read 단계별 데이터 흐름">' +
          defs('buf-r') +
          '<rect x="12" y="10" width="836" height="72" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<rect x="12" y="92" width="836" height="114" rx="9" fill="var(--surface)" stroke="var(--border)" />' +
          '<rect x="12" y="216" width="836" height="60" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<text x="24" y="42" font-size="12" font-weight="700" fill="var(--text-muted)">USER</text>' +
          '<text x="24" y="152" font-size="12" font-weight="700" fill="var(--text-muted)">KERNEL</text>' +
          '<text x="24" y="250" font-size="12" font-weight="700" fill="var(--text-muted)">HW</text>' +
          '<g class="svg-node" data-node="ubuf"><rect class="node-box" x="108" y="22" width="210" height="48" rx="8" fill="var(--card)" stroke="var(--primary)" stroke-width="1.5" />' +
          '<text x="213" y="43" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">유저 버퍼 (User Buffer)</text>' +
          '<text x="213" y="61" text-anchor="middle" font-size="12" fill="var(--text-muted)">read(fd, buf, len)</text></g>' +
          '<g class="svg-node" data-node="vfs"><rect class="node-box" x="108" y="114" width="176" height="68" rx="8" fill="var(--card)" stroke="var(--border-strong)" stroke-width="1.4" />' +
          '<text x="196" y="143" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">VFS 계층</text>' +
          '<text x="196" y="164" text-anchor="middle" font-size="12" fill="var(--text-muted)">권한·오프셋 검증</text></g>' +
          '<g class="svg-node" data-node="pcache"><rect class="node-box" x="342" y="114" width="220" height="68" rx="8" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="1.6" />' +
          '<text x="452" y="143" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">OS Page Cache</text>' +
          '<text x="452" y="164" text-anchor="middle" font-size="12" fill="var(--text-muted)">(inode, offset) -&gt; PFN</text></g>' +
          '<g class="svg-node" data-node="block"><rect class="node-box" x="620" y="114" width="210" height="68" rx="8" fill="var(--card)" stroke="var(--border-strong)" stroke-width="1.4" />' +
          '<text x="725" y="143" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">FS · Block · NVMe drv</text>' +
          '<text x="725" y="164" text-anchor="middle" font-size="12" fill="var(--text-muted)">Extent 매핑 · bio 제출</text></g>' +
          '<g class="svg-node" data-node="nvme"><rect class="node-box" x="620" y="226" width="210" height="40" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.5" />' +
          '<text x="725" y="251" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">NVMe / SSD 스토리지</text></g>' +
          '<path class="svg-edge" data-edge="e-sys" d="M 196 70 L 196 111" fill="none" stroke="var(--primary)" stroke-width="2.4" marker-end="url(#buf-r-pri)" />' +
          '<path class="svg-edge" data-edge="e-lookup" d="M 284 148 L 339 148" fill="none" stroke="var(--warn)" stroke-width="2.4" marker-end="url(#buf-r-warn)" />' +
          '<path class="svg-edge" data-edge="e-miss" d="M 562 148 L 617 148" fill="none" stroke="var(--err)" stroke-width="2.4" marker-end="url(#buf-r-err)" />' +
          '<path class="svg-edge" data-edge="e-bio" d="M 725 182 L 725 223" fill="none" stroke="var(--warn)" stroke-width="2.4" marker-end="url(#buf-r-warn)" />' +
          '<path class="svg-edge" data-edge="e-dma1" d="M 620 246 L 452 246 L 452 185" fill="none" stroke="var(--ok)" stroke-width="3" stroke-linejoin="round" marker-end="url(#buf-r-ok)" />' +
          '<path class="svg-edge" data-edge="e-copy" d="M 452 114 L 452 46 L 321 46" fill="none" stroke="var(--err)" stroke-width="3" stroke-linejoin="round" marker-end="url(#buf-r-err)" />' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-miss"><rect x="546" y="100" width="90" height="22" rx="11" fill="var(--err)" /><text x="591" y="115" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Cache Miss</text></g>' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-dma1"><rect x="466" y="233" width="140" height="22" rx="11" fill="var(--ok)" /><text x="536" y="248" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">① DMA + Read-Ahead</text></g>' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-copy"><rect x="366" y="34" width="150" height="22" rx="11" fill="var(--err)" /><text x="441" y="49" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">② CPU 복사 (memcpy)</text></g>' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-hit"><rect x="394" y="100" width="116" height="22" rx="11" fill="var(--ok)" /><text x="452" y="115" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Cache Hit (즉시)</text></g>' +
          '</svg>',
        steps: [
          { title: '1. read() 시스템 콜 진입', detail: '유저 프로세스가 read(fd, buf, len)를 호출해 커널 VFS로 진입합니다. VFS는 파일 권한과 읽기 오프셋을 확인합니다.', nodes: ['ubuf', 'vfs'], edges: ['e-sys'], badges: [], symbols: ['sys_read()', 'vfs_read()'] },
          { title: '2. OS Page Cache 조회 (Miss)', detail: '커널은 (inode, page index)를 키로 Page Cache XArray를 조회합니다. 찾는 페이지가 없으면 Cache Miss로 판단하고 하위 블록 계층에 요청합니다.', nodes: ['vfs', 'pcache', 'block'], edges: ['e-lookup', 'e-miss'], badges: ['b-miss'], symbols: ['filemap_read()', 'XArray'] },
          { title: '3. 1차 DMA: NVMe -> Page Cache', detail: 'FS가 오프셋을 디스크 LBA로 바꾸고 bio를 제출합니다. NVMe DMA가 Page Cache 프레임으로 전송하며, Read-Ahead로 인접 블록도 함께 가져옵니다.', nodes: ['block', 'nvme', 'pcache'], edges: ['e-bio', 'e-dma1'], badges: ['b-dma1'], symbols: ['submit_bio()', 'Read-Ahead'] },
          { title: '4. 2차 CPU 복사: Page Cache -> 유저 버퍼', detail: 'DMA가 끝나면 CPU가 커널 Page Cache에서 유저 버퍼(buf)로 바이트를 복사합니다. 메모리가 2벌 사용되고 CPU 대역폭을 소비합니다.', nodes: ['pcache', 'ubuf'], edges: ['e-copy'], badges: ['b-copy'], symbols: ['copy_to_user()'] },
          { title: '5. 재읽기 시 Page Cache Hit', detail: '같은 범위를 다시 읽으면 디스크 I/O(3단계)를 생략하고 DRAM의 Page Cache에서 CPU 복사만으로 빠르게 반환합니다.', nodes: ['ubuf', 'vfs', 'pcache'], edges: ['e-sys', 'e-lookup', 'e-copy'], badges: ['b-hit'], symbols: ['Cache Hit', 'Zero Disk I/O'] },
        ],
      },
      {
        id: 'write',
        label: 'Write 경로',
        svg:
          '<svg viewBox="0 0 860 286" role="img" aria-label="Buffered Write 단계별 데이터 흐름">' +
          defs('buf-w') +
          '<rect x="12" y="10" width="836" height="72" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<rect x="12" y="92" width="836" height="114" rx="9" fill="var(--surface)" stroke="var(--border)" />' +
          '<rect x="12" y="216" width="836" height="60" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<text x="24" y="42" font-size="12" font-weight="700" fill="var(--text-muted)">USER</text>' +
          '<text x="24" y="152" font-size="12" font-weight="700" fill="var(--text-muted)">KERNEL</text>' +
          '<text x="24" y="250" font-size="12" font-weight="700" fill="var(--text-muted)">HW</text>' +
          '<g class="svg-node" data-node="ubuf"><rect class="node-box" x="108" y="22" width="210" height="48" rx="8" fill="var(--card)" stroke="var(--primary)" stroke-width="1.5" />' +
          '<text x="213" y="43" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">유저 버퍼 (User Buffer)</text>' +
          '<text x="213" y="61" text-anchor="middle" font-size="12" fill="var(--text-muted)">write(fd, buf, len)</text></g>' +
          '<g class="svg-node" data-node="vfs"><rect class="node-box" x="108" y="114" width="176" height="68" rx="8" fill="var(--card)" stroke="var(--border-strong)" stroke-width="1.4" />' +
          '<text x="196" y="143" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">VFS 계층</text>' +
          '<text x="196" y="164" text-anchor="middle" font-size="12" fill="var(--text-muted)">파일 크기·락 관리</text></g>' +
          '<g class="svg-node" data-node="pcache"><rect class="node-box" x="342" y="114" width="220" height="68" rx="8" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="1.6" />' +
          '<text x="452" y="143" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">OS Page Cache</text>' +
          '<text x="452" y="164" text-anchor="middle" font-size="12" fill="var(--text-muted)">Dirty Page로 표시됨</text></g>' +
          '<g class="svg-node" data-node="block"><rect class="node-box" x="620" y="114" width="210" height="68" rx="8" fill="var(--card)" stroke="var(--border-strong)" stroke-width="1.4" />' +
          '<text x="725" y="143" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">Writeback / FS / Block</text>' +
          '<text x="725" y="164" text-anchor="middle" font-size="12" fill="var(--text-muted)">비동기 Flusher · fsync</text></g>' +
          '<g class="svg-node" data-node="nvme"><rect class="node-box" x="620" y="226" width="210" height="40" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.5" />' +
          '<text x="725" y="251" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">NVMe / SSD 스토리지</text></g>' +
          '<path class="svg-edge" data-edge="e-sys" d="M 196 70 L 196 111" fill="none" stroke="var(--primary)" stroke-width="2.4" marker-end="url(#buf-w-pri)" />' +
          '<path class="svg-edge" data-edge="e-copy" d="M 318 46 L 452 46 L 452 111" fill="none" stroke="var(--err)" stroke-width="3" stroke-linejoin="round" marker-end="url(#buf-w-err)" />' +
          '<path class="svg-edge" data-edge="e-wb" d="M 562 148 L 617 148" fill="none" stroke="var(--warn)" stroke-width="2.8" marker-end="url(#buf-w-warn)" />' +
          '<path class="svg-edge" data-edge="e-dma" d="M 725 182 L 725 223" fill="none" stroke="var(--warn)" stroke-width="2.8" marker-end="url(#buf-w-warn)" />' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-copy"><rect x="358" y="34" width="154" height="22" rx="11" fill="var(--err)" /><text x="435" y="49" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">① CPU 복사 + Dirty</text></g>' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-ret"><rect x="108" y="190" width="176" height="22" rx="11" fill="var(--ok)" /><text x="196" y="205" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">즉시 반환 (DRAM 대기)</text></g>' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-wb"><rect x="616" y="100" width="166" height="22" rx="11" fill="var(--warn)" /><text x="699" y="115" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">② 비동기 Writeback</text></g>' +
          '</svg>',
        steps: [
          { title: '1. write() 시스템 콜 진입', detail: '유저 프로세스가 write(fd, buf, len)를 호출하면 VFS가 파일 락과 권한을 확인하고 쓰기 영역을 준비합니다.', nodes: ['ubuf', 'vfs'], edges: ['e-sys'], badges: [], symbols: ['sys_write()', 'vfs_write()'] },
          { title: '2. CPU 복사 및 Dirty Page 표시', detail: '유저 버퍼의 내용이 DRAM의 Page Cache로 복사되고(copy_from_user), 해당 페이지는 Dirty 상태로 표시됩니다.', nodes: ['ubuf', 'pcache'], edges: ['e-copy'], badges: ['b-copy'], symbols: ['copy_from_user()', 'folio_mark_dirty()'] },
          { title: '3. 디스크 쓰기 전에 즉시 반환', detail: '디스크에 닿기 전에 바로 반환되므로 체감 지연이 매우 짧습니다. 대신 갑자기 전원이 꺼지면 Dirty Page 내용이 사라질 수 있습니다.', nodes: ['ubuf', 'vfs', 'pcache'], edges: [], badges: ['b-ret'], symbols: ['Delayed Write', 'dirty_ratio'] },
          { title: '4. 백그라운드 Writeback 또는 fsync()', detail: '일정 시간·비율에 도달하면 커널 Flusher가 Dirty Page를 모아 비동기 DMA로 NVMe에 내려씁니다. 즉시 영속성이 필요하면 fsync()를 호출해야 합니다.', nodes: ['pcache', 'block', 'nvme'], edges: ['e-wb', 'e-dma'], badges: ['b-wb'], symbols: ['bdi_writeback', 'fsync()'] },
        ],
      },
    ],
  };

  /* -------------------------------------------------------------
   * 2. O_DIRECT
   * ----------------------------------------------------------- */
  C['o-direct'] = {
    id: 'o-direct',
    title: 'O_DIRECT (Direct I/O)',
    shortTitle: 'O_DIRECT',
    zone: 'User Space',
    layers: ['L1', 'L3'],
    axis: 'io',
    status: 'done',
    dataUnit: 'open(..., O_DIRECT) -> Aligned Buffer <-> bio',
    summary: 'open() 플래그로 지정하며 OS Page Cache와 CPU 복사를 우회해, 정렬된 유저 버퍼와 스토리지 장치 사이에 1단계 Direct DMA를 수행합니다.',
    readRole: 'VFS가 struct file의 O_DIRECT 플래그를 확인하면 Page Cache 조회와 적재를 건너뜁니다. 커널이 유저 버퍼 Page Table에서 물리 PFN을 Pin 고정(GUP)한 뒤, FS·Block·드라이버를 거쳐 NVMe에서 유저 버퍼로 직접 DMA합니다.',
    writeRole: 'Dirty Page를 만들지 않고, 겹치는 기존 Page Cache가 있으면 먼저 Flush·무효화합니다. 이후 GUP로 고정한 유저 버퍼에서 NVMe로 직접 DMA를 수행합니다(메타데이터·장치 내부 캐시 플러시는 별도 fsync/O_DSYNC 필요).',
    internals: [
      'IOCB_DIRECT 플래그 (struct file.f_flags)',
      'iomap_dio_rw() / __blockdev_direct_IO()',
      'pin_user_pages() (GUP)로 유저 버퍼 PFN 고정',
      '주소·오프셋·크기 512B/4KB 정렬 검사 (위반 시 EINVAL)',
    ],
    tools: ['strace -e openat,pread64,pwrite64', 'bpftrace iomap_dio_rw', 'iostat -xz 1', 'statx (DIO 정렬 확인)'],
    peers: [
      { label: 'O_SYNC / O_DSYNC', id: null },
      { label: 'O_NONBLOCK', id: null },
      { label: 'Buffered I/O', id: 'buffered-io' },
      { label: 'SPDK (커널 전체 우회)', id: 'spdk' },
    ],
    pitfalls: [
      'O_DIRECT는 Kernel Bypass가 아닙니다. 우회하는 것은 L3의 Page Cache뿐이며, VFS · 파일시스템 · GUP Pin · Block · NVMe 드라이버는 그대로 통과합니다.',
      '버퍼 주소, 파일 오프셋, 전송 크기가 논리 블록 크기(보통 512B/4KB)에 정렬되지 않으면 EINVAL 오류가 반환됩니다.',
      'O_DIRECT 쓰기 완료는 장치 DMA 완료일 뿐, 메타데이터 저널이나 SSD 내부 휘발성 캐시 플러시는 fsync()/O_DSYNC로 따로 보장해야 합니다.',
      '같은 파일에 Buffered I/O나 mmap을 섞으면 커널이 강제 Flush·Invalidate와 TLB Shootdown을 유발해 성능이 떨어지거나 일관성이 깨질 수 있습니다.',
    ],
    related: ['vfs', 'page-fault-gup', 'page-cache', 'fs-local', 'dma-iommu'],
    scenarios: [
      {
        id: 'read',
        label: 'O_DIRECT Read',
        svg:
          '<svg viewBox="0 0 860 286" role="img" aria-label="O_DIRECT Read 단계별 데이터 흐름">' +
          defs('od-r') +
          '<rect x="12" y="10" width="836" height="72" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<rect x="12" y="92" width="836" height="114" rx="9" fill="var(--surface)" stroke="var(--border)" />' +
          '<rect x="12" y="216" width="836" height="60" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<text x="24" y="42" font-size="12" font-weight="700" fill="var(--text-muted)">USER</text>' +
          '<text x="24" y="152" font-size="12" font-weight="700" fill="var(--text-muted)">KERNEL</text>' +
          '<text x="24" y="250" font-size="12" font-weight="700" fill="var(--text-muted)">HW</text>' +
          '<g class="svg-node" data-node="ubuf"><rect class="node-box" x="108" y="22" width="234" height="48" rx="8" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.6" />' +
          '<text x="225" y="43" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">정렬된 유저 버퍼 (Aligned)</text>' +
          '<text x="225" y="61" text-anchor="middle" font-size="12" fill="var(--text-muted)">512B / 4KB 정렬 필수</text></g>' +
          '<g class="svg-node" data-node="pt"><rect class="node-box" x="108" y="114" width="182" height="68" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.5" />' +
          '<text x="199" y="143" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">Page Table + GUP</text>' +
          '<text x="199" y="164" text-anchor="middle" font-size="12" fill="var(--text-muted)">버퍼 PFN Pin 고정</text></g>' +
          '<g class="svg-node" data-node="pcache"><rect class="node-box" x="330" y="114" width="190" height="68" rx="8" fill="var(--card)" stroke="var(--text-muted)" stroke-width="1.3" stroke-dasharray="5 4" />' +
          '<text x="425" y="143" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-muted)">OS Page Cache</text>' +
          '<text x="425" y="164" text-anchor="middle" font-size="12" fill="var(--text-muted)">우회 · 미사용</text></g>' +
          '<g class="svg-node" data-node="block"><rect class="node-box" x="560" y="114" width="210" height="68" rx="8" fill="var(--info-soft)" stroke="var(--info)" stroke-width="1.5" />' +
          '<text x="665" y="143" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">VFS · FS · Block · NVMe</text>' +
          '<text x="665" y="164" text-anchor="middle" font-size="12" fill="var(--text-muted)">커널 I/O 스택은 그대로 통과</text></g>' +
          '<g class="svg-node" data-node="nvme"><rect class="node-box" x="560" y="226" width="210" height="40" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.5" />' +
          '<text x="665" y="251" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">NVMe / SSD 스토리지</text></g>' +
          '<path class="svg-edge" data-edge="e-pin" d="M 199 70 L 199 111" fill="none" stroke="var(--axis-mem)" stroke-width="2.4" marker-end="url(#od-r-mem)" />' +
          '<path class="svg-edge" data-edge="e-ctrl" d="M 290 148 L 320 148 M 526 148 L 557 148" fill="none" stroke="var(--text-muted)" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#od-r-mut)" />' +
          '<path class="svg-edge" data-edge="e-bio" d="M 665 182 L 665 223" fill="none" stroke="var(--primary)" stroke-width="2.4" marker-end="url(#od-r-pri)" />' +
          '<path class="svg-edge" data-edge="e-dma" d="M 770 246 L 818 246 L 818 46 L 345 46" fill="none" stroke="var(--ok)" stroke-width="3.2" stroke-linejoin="round" marker-end="url(#od-r-ok)" />' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-bypass"><rect x="372" y="99" width="106" height="22" rx="11" fill="var(--err)" /><text x="425" y="114" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">우회 (Bypass)</text></g>' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-dma"><rect x="498" y="34" width="194" height="22" rx="11" fill="var(--ok)" /><text x="595" y="49" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">1단계 Direct DMA (복사 0회)</text></g>' +
          '</svg>',
        steps: [
          { title: '1. 정렬된 유저 버퍼 준비', detail: 'posix_memalign() 등으로 블록 크기(512B 또는 4KB)에 정렬된 유저 버퍼를 준비합니다.', nodes: ['ubuf'], edges: [], badges: [], symbols: ['O_DIRECT', 'posix_memalign()'] },
          { title: '2. Page Cache 완전 우회', detail: 'VFS는 open() 시 설정된 O_DIRECT 플래그를 보고 OS Page Cache 조회와 적재를 건너뜁니다.', nodes: ['pcache', 'block'], edges: ['e-ctrl'], badges: ['b-bypass'], symbols: ['IOCB_DIRECT', 'iomap_dio_rw()'] },
          { title: '3. 유저 Page Table 조회 및 페이지 Pin (GUP)', detail: '커널이 유저 Page Table에서 버퍼의 물리 프레임(PFN)을 찾고, DMA 중 스왑·이동되지 않도록 Pin 고정합니다.', nodes: ['ubuf', 'pt'], edges: ['e-pin'], badges: [], symbols: ['pin_user_pages()', 'PFN'] },
          { title: '4. 커널 I/O 스택 통과 (bio 생성)', detail: '파일시스템 Extent 매핑, Block Layer, NVMe 드라이버는 그대로 통과해 유저 PFN을 가리키는 bio 요청을 제출합니다.', nodes: ['block', 'nvme'], edges: ['e-bio'], badges: [], symbols: ['blk-mq', 'submit_bio()'] },
          { title: '5. Direct DMA (복사 0회) 및 Unpin', detail: 'NVMe 컨트롤러가 정렬된 유저 버퍼로 직접 DMA 전송합니다. 완료 후 Pin을 해제하고 read()가 반환됩니다.', nodes: ['nvme', 'ubuf'], edges: ['e-dma'], badges: ['b-dma'], symbols: ['Direct DMA', 'unpin_user_pages()'] },
        ],
      },
      {
        id: 'write',
        label: 'O_DIRECT Write',
        svg:
          '<svg viewBox="0 0 860 286" role="img" aria-label="O_DIRECT Write 단계별 데이터 흐름">' +
          defs('od-w') +
          '<rect x="12" y="10" width="836" height="72" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<rect x="12" y="92" width="836" height="114" rx="9" fill="var(--surface)" stroke="var(--border)" />' +
          '<rect x="12" y="216" width="836" height="60" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<text x="24" y="42" font-size="12" font-weight="700" fill="var(--text-muted)">USER</text>' +
          '<text x="24" y="152" font-size="12" font-weight="700" fill="var(--text-muted)">KERNEL</text>' +
          '<text x="24" y="250" font-size="12" font-weight="700" fill="var(--text-muted)">HW</text>' +
          '<g class="svg-node" data-node="ubuf"><rect class="node-box" x="108" y="22" width="234" height="48" rx="8" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="1.6" />' +
          '<text x="225" y="43" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">정렬된 유저 버퍼 (Aligned)</text>' +
          '<text x="225" y="61" text-anchor="middle" font-size="12" fill="var(--text-muted)">DMA 중 수정 금지</text></g>' +
          '<g class="svg-node" data-node="pt"><rect class="node-box" x="108" y="114" width="182" height="68" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.5" />' +
          '<text x="199" y="143" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">Page Table + GUP</text>' +
          '<text x="199" y="164" text-anchor="middle" font-size="12" fill="var(--text-muted)">버퍼 PFN Pin 고정</text></g>' +
          '<g class="svg-node" data-node="pcache"><rect class="node-box" x="330" y="114" width="190" height="68" rx="8" fill="var(--card)" stroke="var(--text-muted)" stroke-width="1.3" stroke-dasharray="5 4" />' +
          '<text x="425" y="143" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-muted)">OS Page Cache</text>' +
          '<text x="425" y="164" text-anchor="middle" font-size="12" fill="var(--text-muted)">우회 · Dirty 없음</text></g>' +
          '<g class="svg-node" data-node="block"><rect class="node-box" x="560" y="114" width="210" height="68" rx="8" fill="var(--info-soft)" stroke="var(--info)" stroke-width="1.5" />' +
          '<text x="665" y="143" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">FS Extent · Block · NVMe</text>' +
          '<text x="665" y="164" text-anchor="middle" font-size="12" fill="var(--text-muted)">메타데이터는 별도 관리</text></g>' +
          '<g class="svg-node" data-node="nvme"><rect class="node-box" x="560" y="226" width="210" height="40" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.5" />' +
          '<text x="665" y="251" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">NVMe SSD (+내부 캐시)</text></g>' +
          '<path class="svg-edge" data-edge="e-pin" d="M 199 70 L 199 111" fill="none" stroke="var(--axis-mem)" stroke-width="2.4" marker-end="url(#od-w-mem)" />' +
          '<path class="svg-edge" data-edge="e-bio" d="M 665 182 L 665 223" fill="none" stroke="var(--primary)" stroke-width="2.4" marker-end="url(#od-w-pri)" />' +
          '<path class="svg-edge" data-edge="e-dma" d="M 342 46 L 818 46 L 818 246 L 773 246" fill="none" stroke="var(--warn)" stroke-width="3.2" stroke-linejoin="round" marker-end="url(#od-w-warn)" />' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-bypass"><rect x="372" y="99" width="106" height="22" rx="11" fill="var(--err)" /><text x="425" y="114" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">우회 (Bypass)</text></g>' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-dma"><rect x="498" y="34" width="194" height="22" rx="11" fill="var(--warn)" /><text x="595" y="49" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">버퍼 -&gt; NVMe Direct DMA</text></g>' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-sync"><rect x="556" y="190" width="218" height="22" rx="11" fill="var(--err)" /><text x="665" y="205" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">영속성 필요 시 fsync / O_DSYNC</text></g>' +
          '</svg>',
        steps: [
          { title: '1. 정렬 버퍼 작성 후 write() 호출', detail: 'DMA가 진행되는 동안 같은 버퍼를 덮어쓰지 않도록 완료 신호가 올 때까지 유지해야 합니다.', nodes: ['ubuf'], edges: [], badges: [], symbols: ['O_DIRECT', 'write()'] },
          { title: '2. Page Cache 우회 및 버퍼 PFN 고정', detail: 'Dirty Page를 만들지 않고, 유저 Page Table에서 버퍼 물리 프레임을 GUP로 고정합니다. 겹치는 기존 캐시는 먼저 Flush·무효화합니다.', nodes: ['pt', 'pcache'], edges: ['e-pin'], badges: ['b-bypass'], symbols: ['invalidate_inode_pages2()', 'GUP'] },
          { title: '3. 유저 버퍼 -> NVMe Direct DMA', detail: 'NVMe 컨트롤러가 유저 DRAM에서 직접 데이터를 읽어 스토리지로 보냅니다. OS Writeback 지연 변동이 없습니다.', nodes: ['ubuf', 'block', 'nvme'], edges: ['e-bio', 'e-dma'], badges: ['b-dma'], symbols: ['Direct DMA'] },
          { title: '4. 영속성 보장 주의 (fsync / O_DSYNC)', detail: '파일 크기 갱신 같은 메타데이터 저널이나 SSD 내부 휘발성 쓰기 캐시 플러시는 별도 fsync() 또는 O_DSYNC로 보장해야 합니다.', nodes: ['block', 'nvme'], edges: ['e-bio'], badges: ['b-sync'], symbols: ['fsync()', 'O_DSYNC', 'REQ_FUA'] },
        ],
      },
    ],
  };

  /* -------------------------------------------------------------
   * 3. mmap (File Mapping)
   * ----------------------------------------------------------- */
  C['mmap'] = {
    id: 'mmap',
    title: 'mmap (파일 메모리 매핑) & Application VA',
    shortTitle: 'mmap / VA',
    zone: 'User Space',
    layers: ['L1', 'L2', 'L3'],
    axis: 'bridge',
    status: 'done',
    dataUnit: 'Virtual Address (*p) -> PTE -> Page Cache PFN',
    summary: 'OS Page Cache의 물리 프레임을 프로세스 가상 주소(PTE)에 직접 연결해 CPU 복사(memcpy)와 반복 시스템 콜을 없애는 인터페이스입니다.',
    readRole: 'mmap() 시점에는 VMA만 등록되고, 실제 *p를 처음 읽을 때 Page Fault가 발생해 Page Cache 프레임을 PTE에 연결합니다. 이후 재접근은 시스템 콜 없이 TLB Hit(~1ns)만으로 DRAM을 직접 읽습니다.',
    writeRole: '*p에 일반 메모리 store 명령으로 쓰면 Page Cache 물리 프레임이 직접 수정되고 PTE Dirty 비트가 켜집니다. 디스크 반영은 비동기 Writeback이나 msync() 호출 시 일어납니다.',
    internals: [
      'mmap() / munmap() / msync() / madvise()',
      'VMA(vm_area_struct)에 struct file 매핑 등록',
      'filemap_fault() -> set_pte_at() (Zero Copy 연결)',
      'MAP_SHARED vs MAP_PRIVATE (COW) vs MAP_ANONYMOUS',
    ],
    tools: ['cat /proc/<pid>/maps', 'pmap -x <pid>', 'perf stat -e page-faults,major-faults', 'strace -e mmap,msync'],
    peers: [
      { label: 'brk() / sbrk()', id: null },
      { label: 'mmap(MAP_ANONYMOUS)', id: null },
      { label: 'read() / write()', id: 'buffered-io' },
      { label: 'O_DIRECT', id: 'o-direct' },
    ],
    pitfalls: [
      'O_DIRECT로 연 파일 디스크립터에 mmap()을 걸어도 mmap은 Page Cache를 그대로 사용합니다. O_DIRECT는 명시적 read/write 경로에만 적용됩니다.',
      '같은 파일에 mmap과 O_DIRECT를 동시에 섞으면 VFS 락 부재로 Race Condition이 생기고, 커널의 강제 무효화와 TLB Shootdown으로 성능이 저하됩니다.',
      'O_DIRECT용 정렬 버퍼 할당에 쓰는 mmap(MAP_ANONYMOUS)는 파일 매핑이 아닌 익명 RAM 할당이므로 Page Cache 충돌과 무관합니다.',
    ],
    related: ['vma', 'page-table', 'page-cache', 'tlb', 'o-direct'],
    scenarios: [
      {
        id: 'normal',
        label: '정상 동작 흐름',
        svg:
          '<svg viewBox="0 0 860 286" role="img" aria-label="mmap 파일 매핑 단계별 동작 흐름">' +
          defs('mm-n') +
          '<rect x="12" y="10" width="836" height="72" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<rect x="12" y="92" width="836" height="114" rx="9" fill="var(--surface)" stroke="var(--border)" />' +
          '<rect x="12" y="216" width="836" height="60" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<text x="24" y="42" font-size="12" font-weight="700" fill="var(--text-muted)">USER</text>' +
          '<text x="24" y="152" font-size="12" font-weight="700" fill="var(--text-muted)">KERNEL</text>' +
          '<text x="24" y="250" font-size="12" font-weight="700" fill="var(--text-muted)">HW</text>' +
          '<g class="svg-node" data-node="va"><rect class="node-box" x="108" y="22" width="210" height="48" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.6" />' +
          '<text x="213" y="43" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">가상 주소 포인터 (*p)</text>' +
          '<text x="213" y="61" text-anchor="middle" font-size="12" fill="var(--text-muted)">별도 버퍼 없음 · 직접 역참조</text></g>' +
          '<g class="svg-node" data-node="tlb"><rect class="node-box" x="420" y="22" width="210" height="48" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.5" />' +
          '<text x="525" y="43" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">CPU TLB (SRAM 캐시)</text>' +
          '<text x="525" y="61" text-anchor="middle" font-size="12" fill="var(--text-muted)">VA -&gt; Page Cache PFN</text></g>' +
          '<g class="svg-node" data-node="vma"><rect class="node-box" x="108" y="114" width="184" height="68" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.4" />' +
          '<text x="200" y="143" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">VMA (주소 구간)</text>' +
          '<text x="200" y="164" text-anchor="middle" font-size="12" fill="var(--text-muted)">fd와 파일 오프셋 등록</text></g>' +
          '<g class="svg-node" data-node="pt"><rect class="node-box" x="336" y="114" width="184" height="68" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.5" />' +
          '<text x="428" y="143" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">Page Table (PTE)</text>' +
          '<text x="428" y="164" text-anchor="middle" font-size="12" fill="var(--text-muted)">VPN -&gt; 물리 PFN 연결</text></g>' +
          '<g class="svg-node" data-node="pcache"><rect class="node-box" x="564" y="114" width="260" height="68" rx="8" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="1.6" />' +
          '<text x="694" y="143" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">OS Page Cache (실제 프레임)</text>' +
          '<text x="694" y="164" text-anchor="middle" font-size="12" fill="var(--text-muted)">파일 데이터가 담긴 DRAM</text></g>' +
          '<g class="svg-node" data-node="nvme"><rect class="node-box" x="564" y="226" width="260" height="40" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.5" />' +
          '<text x="694" y="251" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">NVMe / SSD 스토리지</text></g>' +
          '<path class="svg-edge" data-edge="e-vma" d="M 200 70 L 200 111" fill="none" stroke="var(--axis-mem)" stroke-width="2.4" marker-end="url(#mm-n-mem)" />' +
          '<path class="svg-edge" data-edge="e-fault" d="M 292 148 L 333 148" fill="none" stroke="var(--err)" stroke-width="2.4" marker-end="url(#mm-n-err)" />' +
          '<path class="svg-edge" data-edge="e-dma" d="M 694 226 L 694 185" fill="none" stroke="var(--warn)" stroke-width="3" marker-end="url(#mm-n-warn)" />' +
          '<path class="svg-edge" data-edge="e-pte" d="M 564 148 L 523 148" fill="none" stroke="var(--ok)" stroke-width="3" marker-end="url(#mm-n-ok)" />' +
          '<path class="svg-edge" data-edge="e-tlb" d="M 318 46 L 417 46" fill="none" stroke="var(--primary)" stroke-width="2.6" marker-end="url(#mm-n-pri)" />' +
          '<path class="svg-edge" data-edge="e-direct" d="M 630 46 L 694 46 L 694 111" fill="none" stroke="var(--ok)" stroke-width="3" stroke-linejoin="round" marker-end="url(#mm-n-ok)" />' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-fault"><rect x="274" y="99" width="120" height="22" rx="11" fill="var(--err)" /><text x="334" y="114" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">PTE=0 Fault</text></g>' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-dma"><rect x="596" y="196" width="196" height="22" rx="11" fill="var(--warn)" /><text x="694" y="211" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Major Fault DMA 로드</text></g>' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-hit"><rect x="646" y="34" width="132" height="22" rx="11" fill="var(--ok)" /><text x="712" y="49" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">TLB Hit 직행</text></g>' +
          '</svg>',
        steps: [
          { title: '1. mmap() 호출 (VMA만 생성)', detail: 'mmap() 직후에는 디스크 I/O가 거의 없고, VMA 목록에 파일 매핑 구간 장부만 등록됩니다.', nodes: ['va', 'vma'], edges: ['e-vma'], badges: [], symbols: ['mmap()', 'vm_area_struct'] },
          { title: '2. 첫 접근 시 Page Fault', detail: 'PTE가 비어(Present=0) 있으므로 *p 접근 순간 하드웨어 예외가 발생해 커널 Fault 핸들러가 실행됩니다.', nodes: ['va', 'vma', 'pt'], edges: ['e-fault'], badges: ['b-fault'], symbols: ['PTE Present=0', 'do_page_fault()'] },
          { title: '3. Page Cache 검색 및 Major Fault DMA', detail: 'Page Cache에 있으면 즉시 연결(Minor Fault)하고, 없으면 NVMe에서 Page Cache로 DMA 로드합니다(Major Fault).', nodes: ['pcache', 'nvme'], edges: ['e-dma'], badges: ['b-dma'], symbols: ['filemap_fault()', 'Major Fault'] },
          { title: '4. PTE를 Page Cache PFN에 직접 매핑', detail: '별도 memcpy() 없이 PTE가 Page Cache 물리 프레임을 그대로 가리킵니다.', nodes: ['pt', 'pcache'], edges: ['e-pte'], badges: [], symbols: ['set_pte_at()', 'Zero Copy'] },
          { title: '5. 재접근 시 TLB Hit 직행', detail: '매핑이 TLB에 캐싱되면 이후 접근은 시스템 콜 없이 일반 메모리 명령만으로 처리됩니다.', nodes: ['va', 'tlb', 'pcache'], edges: ['e-tlb', 'e-direct'], badges: ['b-hit'], symbols: ['TLB Hit', 'No Syscall'] },
        ],
      },
      {
        id: 'conflict',
        label: 'O_DIRECT 혼용 충돌',
        svg:
          '<svg viewBox="0 0 860 286" role="img" aria-label="동일 파일에 mmap과 O_DIRECT 혼용 시 발생하는 충돌">' +
          defs('mm-c') +
          '<rect x="12" y="10" width="836" height="72" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<rect x="12" y="92" width="836" height="114" rx="9" fill="var(--surface)" stroke="var(--border)" />' +
          '<rect x="12" y="216" width="836" height="60" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<g class="svg-node" data-node="procA"><rect class="node-box" x="42" y="22" width="268" height="48" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.5" />' +
          '<text x="176" y="43" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">스레드 A (mmap)</text>' +
          '<text x="176" y="61" text-anchor="middle" font-size="12" fill="var(--text-muted)">VFS 락 없이 *p 직접 수정</text></g>' +
          '<g class="svg-node" data-node="procB"><rect class="node-box" x="550" y="22" width="268" height="48" rx="8" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.5" />' +
          '<text x="684" y="43" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">스레드 B (O_DIRECT)</text>' +
          '<text x="684" y="61" text-anchor="middle" font-size="12" fill="var(--text-muted)">Page Cache 우회 직접 I/O</text></g>' +
          '<g class="svg-node" data-node="pcache"><rect class="node-box" x="42" y="114" width="268" height="68" rx="8" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="1.6" />' +
          '<text x="176" y="143" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">OS Page Cache (Dirty/Mapped)</text>' +
          '<text x="176" y="164" text-anchor="middle" font-size="12" fill="var(--text-muted)">A의 수정본이 여기에 먼저 존재</text></g>' +
          '<g class="svg-node" data-node="conflict"><rect class="node-box" x="348" y="108" width="320" height="80" rx="8" fill="var(--err-soft)" stroke="var(--err)" stroke-width="1.7" stroke-dasharray="6 4" />' +
          '<text x="508" y="132" text-anchor="middle" font-size="13" font-weight="700" fill="var(--err)">충돌: 일관성 깨짐 &amp; 성능 저하</text>' +
          '<text x="508" y="154" text-anchor="middle" font-size="12" fill="var(--text)">강제 Flush + Invalidate + TLB Shootdown</text>' +
          '<text x="508" y="174" text-anchor="middle" font-size="12" fill="var(--text-muted)">매핑 페이지 EBUSY 잔류 시 데이터 불일치</text></g>' +
          '<g class="svg-node" data-node="nvme"><rect class="node-box" x="280" y="226" width="300" height="40" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.5" />' +
          '<text x="430" y="251" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">NVMe / SSD (동일 물리 파일)</text></g>' +
          '<path class="svg-edge" data-edge="e-a" d="M 176 70 L 176 111" fill="none" stroke="var(--axis-mem)" stroke-width="2.6" marker-end="url(#mm-c-mem)" />' +
          '<path class="svg-edge" data-edge="e-wb" d="M 176 182 L 176 246 L 277 246" fill="none" stroke="var(--warn)" stroke-width="2.4" marker-end="url(#mm-c-warn)" />' +
          '<path class="svg-edge" data-edge="e-b" d="M 730 70 L 730 246 L 583 246" fill="none" stroke="var(--ok)" stroke-width="3" stroke-linejoin="round" marker-end="url(#mm-c-ok)" />' +
          '<path class="svg-edge" data-edge="e-inv" d="M 310 148 L 345 148" fill="none" stroke="var(--err)" stroke-width="2.4" marker-end="url(#mm-c-err)" />' +
          '<path class="svg-edge" data-edge="e-race" d="M 668 148 L 727 148" fill="none" stroke="var(--err)" stroke-width="2.4" marker-end="url(#mm-c-err)" />' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-race"><rect x="646" y="233" width="176" height="22" rx="11" fill="var(--err)" /><text x="734" y="248" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Race / Stale 데이터</text></g>' +
          '</svg>',
        steps: [
          { title: '1. mmap 스레드가 Page Cache를 직접 수정', detail: 'VFS 락 없이 메모리 store 명령으로 Page Cache 프레임을 직접 고칩니다.', nodes: ['procA', 'pcache'], edges: ['e-a'], badges: [], symbols: ['No VFS Lock'] },
          { title: '2. O_DIRECT 스레드가 같은 파일에 직접 접근', detail: 'Page Cache를 거치지 않고 NVMe 블록에 직접 DMA I/O를 시도해 두 경로의 시점이 갈라집니다.', nodes: ['procB', 'nvme'], edges: ['e-b'], badges: [], symbols: ['O_DIRECT', 'Split View'] },
          { title: '3. 커널 강제 Flush · Invalidate · TLB Shootdown', detail: '커널이 O_DIRECT 전후 겹친 페이지를 Flush하고 매핑을 끊으며 다른 코어 TLB를 비웁니다.', nodes: ['pcache', 'conflict', 'nvme'], edges: ['e-inv', 'e-wb'], badges: [], symbols: ['filemap_write_and_wait()', 'invalidate_inode_pages2()'] },
          { title: '4. EBUSY 잔류 및 Race Condition 위험', detail: '매핑 중인 페이지는 무효화에 실패할 수 있어 Stale 데이터나 손상이 생깁니다.', nodes: ['conflict', 'pcache', 'procB', 'nvme'], edges: ['e-inv', 'e-race', 'e-b'], badges: ['b-race'], symbols: ['EBUSY', 'Race Condition'] },
        ],
      },
    ],
  };

  /* -------------------------------------------------------------
   * 4. io_uring
   * ----------------------------------------------------------- */
  C['io-uring'] = {
    id: 'io-uring',
    title: 'io_uring (비동기 공유 링 I/O)',
    shortTitle: 'io_uring',
    zone: 'User Space',
    layers: ['L1', 'L4'],
    axis: 'io',
    status: 'done',
    dataUnit: 'SQE (Submission Queue) <-> CQE (Completion Queue)',
    summary: '유저와 커널이 Submission/Completion 링 버퍼를 mmap으로 공유해 시스템 콜 오버헤드를 줄이고 높은 큐 깊이의 비동기 I/O를 수행합니다.',
    readRole: '유저 앱이 여러 읽기 요청(SQE)을 공유 SQ에 연속으로 채우고 io_uring_enter() 1회(SQPOLL 시 0회)로 제출합니다. 완료된 결과(CQE)는 공유 CQ에서 시스템 콜 없이 회수합니다.',
    writeRole: '쓰기 요청(SQE)도 배치 제출하며 O_DIRECT·Fixed Buffers와 조합하면 Page Cache 복사와 반복 GUP Pin 비용까지 줄일 수 있습니다. 영속성은 IORING_OP_FSYNC로 연결합니다.',
    internals: [
      'io_uring_setup() / io_uring_enter() / io_uring_register()',
      '공유 링 버퍼(SQ/CQ)를 mmap으로 유저·커널 공유',
      'IORING_SETUP_SQPOLL (커널 폴링 스레드, 0-Syscall)',
      'IORING_REGISTER_BUFFERS (고정 버퍼 재사용)',
    ],
    tools: ['perf trace -e io_uring:*', 'bpftrace io_uring tracepoints', 'fio --ioengine=io_uring', 'iostat -xz 1'],
    peers: [
      { label: 'libaio (구형 비동기 I/O)', id: null },
      { label: 'epoll (네트워크 준비 알림)', id: null },
      { label: 'O_DIRECT', id: 'o-direct' },
      { label: 'SPDK', id: 'spdk' },
    ],
    pitfalls: [
      'io_uring 자체는 Page Cache 우회 옵션이 아닙니다. O_DIRECT로 연 파일과 조합해야 Page Cache를 우회합니다.',
      '여전히 L4 커널 계층을 통과하므로 SPDK 같은 완전한 Kernel Bypass는 아닙니다.',
    ],
    related: ['o-direct', 'spdk', 'vfs', 'blk-mq'],
    scenarios: [
      {
        id: 'ring',
        label: 'SQ/CQ 배치 흐름',
        svg:
          '<svg viewBox="0 0 860 286" role="img" aria-label="io_uring 공유 링 버퍼 단계별 흐름">' +
          defs('ur') +
          '<rect x="12" y="10" width="836" height="84" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<rect x="12" y="104" width="836" height="104" rx="9" fill="var(--surface)" stroke="var(--border)" />' +
          '<rect x="12" y="218" width="836" height="58" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<g class="svg-node" data-node="app"><rect class="node-box" x="34" y="26" width="190" height="52" rx="8" fill="var(--card)" stroke="var(--primary)" stroke-width="1.5" />' +
          '<text x="129" y="48" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">유저 앱 (Event Loop)</text>' +
          '<text x="129" y="66" text-anchor="middle" font-size="12" fill="var(--text-muted)">정렬 버퍼 풀 관리</text></g>' +
          '<g class="svg-node" data-node="sq"><rect class="node-box" x="288" y="26" width="230" height="52" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.6" />' +
          '<text x="403" y="48" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">공유 SQ (Submission)</text>' +
          '<text x="403" y="66" text-anchor="middle" font-size="12" fill="var(--text-muted)">요청(SQE) 배치 적재</text></g>' +
          '<g class="svg-node" data-node="cq"><rect class="node-box" x="580" y="26" width="240" height="52" rx="8" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.6" />' +
          '<text x="700" y="48" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">공유 CQ (Completion)</text>' +
          '<text x="700" y="66" text-anchor="middle" font-size="12" fill="var(--text-muted)">완료 결과(CQE) 수거</text></g>' +
          '<g class="svg-node" data-node="kernel"><rect class="node-box" x="288" y="124" width="532" height="64" rx="8" fill="var(--info-soft)" stroke="var(--info)" stroke-width="1.5" />' +
          '<text x="554" y="151" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">커널 io_uring · FS · blk-mq · NVMe 드라이버</text>' +
          '<text x="554" y="172" text-anchor="middle" font-size="12" fill="var(--text-muted)">io_uring_enter() 1회 또는 SQPOLL 스레드로 일괄 제출</text></g>' +
          '<g class="svg-node" data-node="nvme"><rect class="node-box" x="288" y="228" width="532" height="38" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.5" />' +
          '<text x="554" y="252" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">NVMe SSD (병렬 큐 깊이 Q 처리 · Direct DMA)</text></g>' +
          '<path class="svg-edge" data-edge="e-prep" d="M 224 52 L 285 52" fill="none" stroke="var(--axis-mem)" stroke-width="2.6" marker-end="url(#ur-mem)" />' +
          '<path class="svg-edge" data-edge="e-sub" d="M 403 78 L 403 121" fill="none" stroke="var(--primary)" stroke-width="2.8" marker-end="url(#ur-pri)" />' +
          '<path class="svg-edge" data-edge="e-nvme" d="M 554 188 L 554 225" fill="none" stroke="var(--warn)" stroke-width="2.8" marker-start="url(#ur-warn)" marker-end="url(#ur-warn)" />' +
          '<path class="svg-edge" data-edge="e-comp" d="M 700 124 L 700 81" fill="none" stroke="var(--ok)" stroke-width="2.8" marker-end="url(#ur-ok)" />' +
          '<path class="svg-edge" data-edge="e-reap" d="M 580 52 L 521 52" fill="none" stroke="var(--ok)" stroke-width="2.2" stroke-dasharray="5 3" marker-end="url(#ur-ok)" />' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-batch"><rect x="316" y="92" width="174" height="22" rx="11" fill="var(--primary)" /><text x="403" y="107" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Syscall 1회 일괄 제출</text></g>' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-zero"><rect x="614" y="92" width="172" height="22" rx="11" fill="var(--ok)" /><text x="700" y="107" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">Syscall 0회 회수</text></g>' +
          '</svg>',
        steps: [
          { title: '1. 유저-커널 공유 SQ/CQ 링 생성', detail: 'io_uring_setup()으로 만든 SQ와 CQ를 유저 공간에 mmap해 복사 없이 공유합니다.', nodes: ['app', 'sq', 'cq'], edges: [], badges: [], symbols: ['io_uring_setup()', 'mmap ring'] },
          { title: '2. 여러 SQE를 유저 공간에서 배치 적재', detail: '시스템 콜 없이 수십 개의 읽기·쓰기 요청(SQE)을 SQ 링에 연속으로 채웁니다.', nodes: ['app', 'sq'], edges: ['e-prep'], badges: [], symbols: ['SQE', 'io_uring_prep_read()'] },
          { title: '3. 일괄 제출 및 병렬 Direct DMA', detail: 'io_uring_enter() 1회로 여러 SQE를 한꺼번에 blk-mq와 NVMe 큐에 제출합니다.', nodes: ['sq', 'kernel', 'nvme'], edges: ['e-sub', 'e-nvme'], badges: ['b-batch'], symbols: ['io_uring_enter()', 'SQPOLL'] },
          { title: '4. 공유 CQ에서 Syscall 없이 결과 수거', detail: '유저 앱이 공유 메모리 CQ head 포인터를 읽어 CQE를 바로 회수합니다.', nodes: ['nvme', 'kernel', 'cq', 'app'], edges: ['e-comp', 'e-reap'], badges: ['b-zero'], symbols: ['CQE', 'io_uring_peek_cqe()'] },
        ],
      },
    ],
  };

  /* -------------------------------------------------------------
   * 5. SPDK (Kernel Bypass)
   * ----------------------------------------------------------- */
  C['spdk'] = {
    id: 'spdk',
    title: 'SPDK (User-Space Kernel Bypass)',
    shortTitle: 'SPDK',
    zone: 'User Space',
    layers: ['L1', 'L4', 'L5'],
    axis: 'io',
    status: 'done',
    dataUnit: 'Hugepage Buffer -> PCIe MMIO Doorbell -> NVMe SQ/CQ',
    summary: '커널 I/O 스택(L2~L4) 전체를 우회해 유저 프로세스가 PCIe Doorbell과 하드웨어 NVMe 큐를 직접 제어하고 폴링으로 완료를 회수합니다.',
    readRole: '유저 공간 SPDK 드라이버가 Hugepage DMA 버퍼 주소를 하드웨어 SQ에 직접 쓰고 PCIe Doorbell을 울립니다. 인터럽트 없이 전담 CPU 코어가 CQ를 폴링해 초저지연으로 읽기를 마칩니다.',
    writeRole: '커널 VFS·Page Cache·파일시스템·Block을 전혀 거치지 않고 유저 버퍼에서 NVMe로 직접 DMA 쓰기를 수행합니다. 장치 내부 캐시 플러시도 NVMe FLUSH 명령을 직접 보냅니다.',
    internals: [
      'VFIO / UIO 바인딩으로 커널 NVMe 드라이버 분리',
      'Hugepages(2MB/1GB) 고정 DMA 버퍼 (spdk_dma_zmalloc)',
      '유저 공간에서 직접 NVMe SQ/CQ · MMIO Doorbell 제어',
      '무인터럽트 Lockless Busy Polling 모델',
    ],
    tools: ['spdk_nvme_perf', 'spdk_top', 'lspci -k (vfio-pci 확인)', 'numastat / hugepages 확인'],
    peers: [
      { label: 'DPDK (네트워크 동급)', id: null },
      { label: 'O_DIRECT (L3만 우회)', id: 'o-direct' },
      { label: 'io_uring', id: 'io-uring' },
      { label: 'NVMe 커널 드라이버', id: 'nvme-driver' },
    ],
    pitfalls: [
      'O_DIRECT와 우회 깊이가 완전히 다릅니다. O_DIRECT는 L3 Page Cache만 우회하지만, SPDK는 L2~L4 커널 스택 전체를 우회합니다.',
      '전담 CPU 코어가 계속 폴링을 돌기 때문에 유휴 상태에서도 CPU 사용률이 100%입니다.',
      '일반 파일시스템처럼 여러 프로세스가 /mnt 경로로 장치를 쉽게 공유할 수 없습니다.',
    ],
    related: ['o-direct', 'io-uring', 'dma-iommu', 'nvme-ssd'],
    scenarios: [
      {
        id: 'bypass',
        label: 'Kernel Bypass 흐름',
        svg:
          '<svg viewBox="0 0 860 286" role="img" aria-label="SPDK Kernel Bypass 단계별 흐름">' +
          defs('sp') +
          '<rect x="12" y="10" width="836" height="84" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<rect x="12" y="104" width="836" height="102" rx="9" fill="var(--surface)" stroke="var(--border)" />' +
          '<rect x="12" y="216" width="836" height="60" rx="9" fill="var(--card)" stroke="var(--border)" />' +
          '<g class="svg-node" data-node="app"><rect class="node-box" x="34" y="24" width="236" height="56" rx="8" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.6" />' +
          '<text x="152" y="47" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">유저 앱 + SPDK 드라이버</text>' +
          '<text x="152" y="66" text-anchor="middle" font-size="12" fill="var(--text-muted)">폴링 코어 전담 (인터럽트 X)</text></g>' +
          '<g class="svg-node" data-node="huge"><rect class="node-box" x="320" y="24" width="246" height="56" rx="8" fill="var(--axis-mem-soft)" stroke="var(--axis-mem)" stroke-width="1.5" />' +
          '<text x="443" y="47" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">Hugepage DMA 버퍼 / SQ·CQ</text>' +
          '<text x="443" y="66" text-anchor="middle" font-size="12" fill="var(--text-muted)">TLB Miss 최소화 · 고정 매핑</text></g>' +
          '<g class="svg-node" data-node="kernel"><rect class="node-box" x="34" y="124" width="532" height="64" rx="8" fill="var(--card)" stroke="var(--err)" stroke-width="1.5" stroke-dasharray="6 4" />' +
          '<text x="300" y="151" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-muted)">VFS · Page Cache · FS · Block · 커널 NVMe 드라이버</text>' +
          '<text x="300" y="172" text-anchor="middle" font-size="12" fill="var(--text-muted)">I/O 데이터 경로에서 완전히 제외됨</text></g>' +
          '<g class="svg-node" data-node="vfio"><rect class="node-box" x="606" y="124" width="220" height="64" rx="8" fill="var(--info-soft)" stroke="var(--info)" stroke-width="1.5" />' +
          '<text x="716" y="151" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">VFIO / IOMMU 매핑</text>' +
          '<text x="716" y="172" text-anchor="middle" font-size="12" fill="var(--text-muted)">초기화 시 1회 바인딩</text></g>' +
          '<g class="svg-node" data-node="nvme"><rect class="node-box" x="320" y="226" width="506" height="40" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.6" />' +
          '<text x="573" y="251" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">NVMe 컨트롤러 (PCIe BAR Doorbell &amp; DMA)</text></g>' +
          '<path class="svg-edge" data-edge="e-prep" d="M 270 52 L 317 52" fill="none" stroke="var(--axis-mem)" stroke-width="2.4" marker-end="url(#sp-mem)" />' +
          '<path class="svg-edge" data-edge="e-db" d="M 566 52 L 716 52 L 716 223" fill="none" stroke="var(--ok)" stroke-width="3.2" stroke-linejoin="round" marker-end="url(#sp-ok)" />' +
          '<path class="svg-edge" data-edge="e-dma" d="M 443 226 L 443 83" fill="none" stroke="var(--warn)" stroke-width="3" marker-start="url(#sp-warn)" marker-end="url(#sp-warn)" />' +
          '<path class="svg-edge" data-edge="e-poll" d="M 716 226 L 716 206 L 152 206 L 152 83" fill="none" stroke="var(--primary)" stroke-width="2.6" stroke-dasharray="6 4" stroke-linejoin="round" marker-end="url(#sp-pri)" />' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-bypass"><rect x="202" y="109" width="196" height="22" rx="11" fill="var(--err)" /><text x="300" y="124" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">L2~L4 Kernel Bypass</text></g>' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-db"><rect x="614" y="34" width="176" height="22" rx="11" fill="var(--ok)" /><text x="702" y="49" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">PCIe Doorbell 직접 쓰기</text></g>' +
          '<g class="svg-badge is-hidden-badge" data-badge="b-poll"><rect x="62" y="92" width="176" height="22" rx="11" fill="var(--primary)" /><text x="150" y="107" text-anchor="middle" font-size="12" font-weight="700" fill="var(--primary-fg)">무인터럽트 유저 폴링</text></g>' +
          '</svg>',
        steps: [
          { title: '1. VFIO로 NVMe를 유저 공간에 바인딩', detail: '커널 NVMe 드라이버에서 장치를 분리하고 VFIO로 IOMMU 보호 아래 유저 프로세스에 직접 노출합니다.', nodes: ['vfio', 'nvme'], edges: [], badges: [], symbols: ['VFIO', 'IOMMU'] },
          { title: '2. Hugepage DMA 버퍼와 SQ/CQ 직접 구성', detail: 'Hugepage(2MB/1GB) 메모리 위에 고정 DMA 버퍼와 NVMe 큐(SQ/CQ)를 직접 배치해 TLB 미스를 줄입니다.', nodes: ['app', 'huge'], edges: ['e-prep'], badges: [], symbols: ['Hugepages'] },
          { title: '3. L2~L4 우회 후 Doorbell 직접 링', detail: '커널 스택 전체를 건너뛰고 PCIe MMIO Doorbell을 직접 두드려 DMA를 시작합니다.', nodes: ['app', 'huge', 'kernel', 'nvme'], edges: ['e-db', 'e-dma'], badges: ['b-bypass', 'b-db'], symbols: ['Kernel Bypass', 'MMIO Doorbell'] },
          { title: '4. 유저 폴링으로 완료 즉시 수거', detail: 'CPU 코어가 CQ 메모리를 계속 폴링해 마이크로초(us) 단위 초저지연을 달성합니다.', nodes: ['nvme', 'app'], edges: ['e-poll'], badges: ['b-poll'], symbols: ['Busy Polling'] },
        ],
      },
    ],
  };
})(window.LinuxIOStudy.CONCEPTS);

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
   * VFS
   * ----------------------------------------------------------- */
  C['vfs'] = {
    id: 'vfs',
    title: 'Virtual File System (VFS)',
    shortTitle: 'VFS',
    zone: 'Kernel Space',
    layers: ['L2'],
    axis: 'io',
    status: 'done',
    dataUnit: 'fd -> struct file -> dentry -> inode -> file_operations',
    summary: 'ext4, XFS, Btrfs, NFS, FUSE, /dev 블록 장치 등 서로 다른 대상을 open/read/write라는 단일 인터페이스로 묶는 커널 스위치보드입니다.',
    readRole: '경로를 dcache/icache로 해석해 inode를 찾고, struct file의 f_op->read_iter 함수 포인터로 실제 파일시스템(또는 raw block)에 읽기를 위임합니다. 파일 오프셋(f_pos)과 읽기 권한도 여기서 검사합니다.',
    writeRole: '권한, 파일 크기 제한, O_APPEND/O_DIRECT/O_SYNC 플래그를 검사한 뒤 inode 락 등을 거쳐 대상 FS의 write_iter로 넘깁니다. 실제 Page Cache 사용 여부는 대상 구현과 f_flags로 갈립니다.',
    internals: [
      'struct file (열린 fd별 오프셋·f_flags: O_DIRECT 등 저장)',
      'struct inode (파일 속성, 크기, address_space, 권한)',
      'struct dentry (경로 이름 <-> inode 매핑, dcache 보관)',
      'struct super_block (마운트된 파일시스템 전체 정보)',
    ],
    tools: ['bpftrace vfs_read / vfs_write', 'filetop (eBPF)', 'lsof', 'cat /proc/slabinfo (dentry/inode_cache)'],
    peers: [
      { label: 'VMA (가상 메모리 축 동급)', id: 'vma' },
      { label: 'dcache / icache', id: null },
      { label: 'Disk File Systems', id: 'fs-local' },
    ],
    pitfalls: [
      'O_DIRECT 같은 열기 옵션은 inode가 아니라 열린 파일 핸들인 struct file에 저장됩니다. 따라서 같은 파일을 한쪽은 O_DIRECT, 다른 쪽은 기본으로 열 수 있습니다.',
      '같은 파일을 두 번 open()하면 inode는 공유하지만 struct file과 현재 읽기 위치(f_pos)는 따로 생성됩니다.',
    ],
    related: ['buffered-io', 'o-direct', 'page-cache', 'fs-local', 'fs-other', 'raw-block'],
  };

  /* -------------------------------------------------------------
   * Local Disk File Systems
   * ----------------------------------------------------------- */
  C['fs-local'] = {
    id: 'fs-local',
    title: 'Disk File Systems (ext4 · XFS · Btrfs · F2FS)',
    shortTitle: 'ext4 / XFS',
    zone: 'Kernel Space',
    layers: ['L4'],
    axis: 'io',
    status: 'done',
    dataUnit: 'File Offset (inode) -> Extent / LBA Range -> struct bio',
    summary: '파일 안의 논리 오프셋을 디스크의 물리 섹터(LBA) 범위로 바꾸고, 디렉터리·권한·저널링(크래시 복구)을 책임지는 블록 기반 파일시스템 계층입니다.',
    readRole: 'Extent Tree(ext4/XFS)를 조회해 파일 오프셋에 해당하는 디스크 LBA 구간을 찾고, struct bio를 만들어 하위 Device Mapper나 Block Layer로 내려보냅니다. Buffered Read는 Page Cache Miss 시, O_DIRECT Read는 매 요청마다 호출됩니다.',
    writeRole: '새 블록이 필요하면 공간을 할당(Delayed Allocation 포함)하고 저널(ext4 JBD2, XFS Log)을 기록합니다. O_DIRECT라도 파일 크기가 늘거나 새 Extent가 할당될 때는 메타데이터 락과 저널링이 개입합니다.',
    internals: [
      'Extent Tree / B+Tree (논리 블록 -> 연속 물리 LBA 매핑)',
      '저널링 (ext4 JBD2, XFS Log) / COW (Btrfs, ZFS)',
      'iomap 프레임워크 (XFS·ext4·btrfs 공통 Direct I/O 경로)',
      'inode / 블록 비트맵 공간 할당기',
    ],
    tools: ['df -T', 'filefrag -v <file>', 'xfs_bmap <file>', 'ext4slower / xfsslower (eBPF)'],
    peers: [
      { label: 'FUSE · OverlayFS · NFS', id: 'fs-other' },
      { label: 'Raw Block Device (FS 우회)', id: 'raw-block' },
      { label: 'Page Fault / GUP (L4 메모리 동급)', id: 'page-fault-gup' },
    ],
    pitfalls: [
      'O_DIRECT를 써도 파일시스템 Extent 변환과 메타데이터 락은 그대로 거칩니다. 그래서 파일시스템 위에서 미할당 영역에 쓰기(append)를 하면 지터가 커질 수 있습니다.',
      'fsync()는 데이터 블록뿐 아니라 파일 크기·Extent 등 파일시스템 메타데이터 저널까지 함께 안전하게 기록합니다.',
    ],
    related: ['vfs', 'page-cache', 'device-mapper', 'bio', 'fs-other'],
  };

  /* -------------------------------------------------------------
   * Other File Systems (FUSE / OverlayFS / NFS / tmpfs)
   * ----------------------------------------------------------- */
  C['fs-other'] = {
    id: 'fs-other',
    title: '스택 · 네트워크 · 특수 FS (FUSE · Overlay · NFS · tmpfs)',
    shortTitle: 'FUSE/NFS',
    zone: 'Kernel Space',
    layers: ['L4'],
    axis: 'io',
    status: 'done',
    dataUnit: 'VFS -> Stack / User Daemon / RPC / RAM',
    summary: '로컬 디스크에 바로 매핑되지 않고 다른 FS를 겹치거나(OverlayFS), 유저 데몬(FUSE), 네트워크(NFS/Ceph), 또는 DRAM 자체(tmpfs/procfs)로 동작하는 파일시스템들입니다.',
    readRole: 'OverlayFS는 upper/lower 레이어로 위임하고, NFS/Ceph는 RPC 패킷을 네트워크 스택으로 보냅니다. FUSE는 /dev/fuse를 통해 커널에서 유저 공간 데몬으로 왕복한 뒤 결과를 돌려줍니다.',
    writeRole: 'tmpfs는 디스크 없이 Page Cache DRAM에만 기록합니다. OverlayFS는 lower 파일을 수정할 때 Copy-up으로 upper에 복사하고, FUSE는 추가 컨텍스트 스위칭 비용이 듭니다.',
    internals: [
      'FUSE (/dev/fuse 유저-커널 왕복, passthrough 최적화)',
      'OverlayFS (컨테이너 이미지 lowerdir/upperdir 적층)',
      'NFS / SMB / CephFS (네트워크 RPC 기반 분산 FS)',
      'tmpfs / procfs / sysfs (특수 목적 · RAM 전용 FS)',
    ],
    tools: ['mount -t', 'findmnt', 'nfsstat / nfsiostat', 'bpftrace tracepoint:fuse:*'],
    peers: [
      { label: 'ext4 / XFS / Btrfs / F2FS', id: 'fs-local' },
      { label: 'Raw Block Device', id: 'raw-block' },
    ],
    pitfalls: [
      'FUSE는 일반 디스크 FS보다 유저<->커널 왕복이 추가되어 작은 랜덤 I/O 지연이 커지기 쉽습니다.',
      'tmpfs는 디스크를 전혀 타지 않으므로 O_DIRECT나 I/O 스케줄러의 의미가 없습니다.',
    ],
    related: ['vfs', 'fs-local', 'page-cache'],
  };

  /* -------------------------------------------------------------
   * Raw Block Device
   * ----------------------------------------------------------- */
  C['raw-block'] = {
    id: 'raw-block',
    title: 'Raw Block Device (/dev/nvme0n1)',
    shortTitle: 'Raw Dev',
    zone: 'Kernel Space',
    layers: ['L4'],
    axis: 'io',
    status: 'done',
    dataUnit: 'Device Byte Offset -> LBA -> struct bio',
    summary: '파일시스템(ext4/XFS)을 거치지 않고 /dev/nvme0n1 같은 블록 디바이스 노드를 직접 열어 LBA 주소로 읽고 쓰는 경로입니다.',
    readRole: 'VFS가 bdev 파일 오퍼레이션으로 넘기면 FS Extent 조회 없이 장치 오프셋이 곧장 LBA가 되어 bio가 생성됩니다. O_DIRECT와 조합하면 Page Cache와 FS를 모두 건너뜁니다.',
    writeRole: 'FS 저널링이나 메타데이터 오버헤드 없이 블록 장치에 직접 씁니다. 데이터베이스, 분산 스토리지 엔진, 벤치마크 도구(fio)가 자주 사용합니다.',
    internals: [
      'block_device (bdev) 특수 inode',
      'def_blk_fops (bdev_read_iter / bdev_write_iter)',
      'O_DIRECT 조합 시 Page Cache와 FS 둘 다 우회',
    ],
    tools: ['lsblk -o NAME,SIZE,TYPE,MOUNTPOINT', 'fio --filename=/dev/nvme0n1', 'blockdev --getss'],
    peers: [
      { label: 'Disk File Systems (ext4/XFS)', id: 'fs-local' },
      { label: 'SPDK (커널 드라이버까지 우회)', id: 'spdk' },
    ],
    pitfalls: [
      'Raw Block Device에 기본 Buffered I/O(O_DIRECT 없이)로 접근하면 블록 디바이스용 Page Cache를 사용합니다. FS 우회 != Page Cache 우회입니다.',
      '파일시스템이 없으므로 파일 이름·권한·폴더·크래시 복구 저널을 앱이 직접 관리해야 합니다.',
    ],
    related: ['vfs', 'o-direct', 'bio', 'device-mapper'],
  };

  /* -------------------------------------------------------------
   * Device Mapper & MD RAID
   * ----------------------------------------------------------- */
  C['device-mapper'] = {
    id: 'device-mapper',
    title: 'Device Mapper (LVM · dm-crypt) & MD RAID',
    shortTitle: 'DM / RAID',
    zone: 'Kernel Space',
    layers: ['L4'],
    axis: 'io',
    status: 'done',
    dataUnit: 'Virtual bio -> Remapped / Split / Mirrored bio',
    summary: '파일시스템과 실제 물리 디스크 사이에 선택적으로 끼워 넣는 가상 블록 계층입니다. 논리 볼륨(LVM), 암호화(dm-crypt), 스냅샷(dm-thin), 소프트웨어 RAID(md)를 구현합니다.',
    readRole: '하위 드라이브로 보내기 전에 bio의 장치와 섹터 번호를 재매핑(LVM)하거나, dm-crypt라면 읽은 데이터를 CPU에서 복호화합니다. RAID1/5/6은 미러 분산 또는 패리티 복구를 처리합니다.',
    writeRole: '쓰기 bio를 암호화(dm-crypt)하거나, 여러 디스크로 분할/복제(RAID0/1/10)하고 패리티를 계산(RAID5/6)합니다. dm-thin/snap은 쓰기 시 새 물리 블록을 할당합니다.',
    internals: [
      'LVM (dm-linear, dm-striped, dm-cache)',
      'dm-crypt (LUKS 전체 디스크 암호화, CPU/AES-NI)',
      'dm-thin / dm-snapshot / dm-multipath',
      'MD RAID (md0: RAID 0 / 1 / 5 / 6 / 10)',
    ],
    tools: ['lsblk -t', 'dmsetup table / status', 'cat /proc/mdstat', 'lvs / vgs'],
    peers: [
      { label: 'ZFS zvol (유사 볼륨 계층)', id: null },
      { label: 'HW RAID 컨트롤러', id: null },
    ],
    pitfalls: [
      'O_DIRECT를 써도 dm-crypt나 MD RAID 같은 가상 블록 계층은 그대로 통과하며, 이 계층이 CPU 암호화나 bio 분할 지연의 원인이 되기도 합니다.',
    ],
    related: ['fs-local', 'raw-block', 'bio', 'blk-mq'],
  };

  /* -------------------------------------------------------------
   * BIO (struct bio)
   * ----------------------------------------------------------- */
  C['bio'] = {
    id: 'bio',
    title: 'BIO (struct bio)',
    shortTitle: 'BIO',
    zone: 'Kernel Space',
    layers: ['L4'],
    axis: 'io',
    status: 'done',
    dataUnit: 'struct bio = (bdev, sector, op, bio_vec[] {page, len, off})',
    summary: 'Linux 블록 계층 내부에서 I/O 요청 하나를 표현하는 핵심 자료구조입니다. 어느 디스크의 몇 번 섹터를, 어떤 메모리 페이지들과 주고받을지 담고 있습니다.',
    readRole: 'FS나 Raw Block이 읽기 섹터 범위와 대상 DRAM 페이지 목록(Page Cache folio 또는 GUP로 고정된 유저 버퍼 PFN)을 bio_vec 배열에 담아 submit_bio()로 제출합니다.',
    writeRole: '쓰기 연산(REQ_OP_WRITE)과 Flush/FUA 플래그(REQ_PREFLUSH, REQ_FUA)를 함께 실어 보냅니다. 장치 크기를 넘어가면 blk-mq에 들어가기 전에 여러 개의 작은 bio로 분할(bio_split)됩니다.',
    internals: [
      'bi_iter (시작 섹터 번호와 남은 바이트 길이)',
      'bio_vec 배열 (분산된 물리 페이지 Scatter-Gather 목록)',
      'bi_opf (REQ_OP_READ/WRITE, REQ_SYNC, REQ_FUA, REQ_RAHEAD)',
      'bi_end_io (DMA 완료 시 호출되는 콜백 함수)',
    ],
    tools: ['biosnoop (eBPF)', 'blktrace / blkparse', 'bpftrace tracepoint:block:block_bio_queue'],
    peers: [
      { label: 'struct request (스케줄러/큐 단위)', id: 'blk-mq' },
      { label: 'NVMe SQE (하드웨어 명령 단위)', id: 'nvme-driver' },
    ],
    pitfalls: [
      '하나의 bio가 항상 1개의 하드웨어 명령이 되지는 않습니다. 연속된 여러 bio가 하나의 request로 병합되거나, 너무 큰 bio가 여럿으로 쪼개집니다.',
    ],
    related: ['fs-local', 'device-mapper', 'io-scheduler', 'blk-mq'],
  };

  /* -------------------------------------------------------------
   * I/O Scheduler
   * ----------------------------------------------------------- */
  C['io-scheduler'] = {
    id: 'io-scheduler',
    title: 'I/O Scheduler (none · mq-deadline · kyber · BFQ)',
    shortTitle: 'I/O Sched',
    zone: 'Kernel Space',
    layers: ['L4'],
    axis: 'io',
    status: 'done',
    dataUnit: 'struct bio -> 병합·재정렬된 struct request',
    summary: '블록 장치로 나가기 전에 인접 요청을 병합(merge)하고 순서를 조정해 처리량·지연·공정성을 제어하는 blk-mq 내부 모듈입니다.',
    readRole: 'mq-deadline은 읽기 기아(starvation)를 막기 위해 읽기에 더 짧은 마감 시간을 줍니다. kyber는 읽기/쓰기 목표 지연을 기준으로 큐 깊이를 동적으로 조절합니다.',
    writeRole: '대량의 비동기 Writeback 쓰기가 전경 읽기 지연을 밀어내지 않도록 조절합니다. 고속 NVMe에서는 오버헤드를 줄이려 none(스케줄러 없음)을 기본으로 쓰는 경우가 많습니다.',
    internals: [
      'none (NVMe 기본값: 병합만 최소화하고 즉시 HW 큐 전달)',
      'mq-deadline (읽기/쓰기 마감 시간 기반 기아 방지)',
      'kyber (목표 지연 기반 큐 토큰 조절)',
      'BFQ (Budget Fair Queueing: 데스크톱 대화형 공정성)',
    ],
    tools: ['cat /sys/block/nvme0n1/queue/scheduler', 'biolatency (eBPF)', 'iostat -xz 1 (avgqu-sz, await)'],
    peers: [
      { label: 'CPU 스케줄러 (CFS/EEVDF)', id: null },
      { label: 'blk-mq 큐 계층', id: 'blk-mq' },
    ],
    pitfalls: [
      '스케줄러를 none으로 두어도 blk-mq의 소프트웨어·하드웨어 큐와 드라이버 계층은 그대로 동작합니다.',
    ],
    related: ['bio', 'blk-mq', 'nvme-driver'],
  };

  /* -------------------------------------------------------------
   * blk-mq
   * ----------------------------------------------------------- */
  C['blk-mq'] = {
    id: 'blk-mq',
    title: 'Multi-Queue Block Layer (blk-mq)',
    shortTitle: 'blk-mq',
    zone: 'Kernel Space',
    layers: ['L4'],
    axis: 'io',
    status: 'done',
    dataUnit: 'Software Staging Queue (ctx) -> Hardware Dispatch Queue (hctx)',
    summary: '과거 단일 요청 큐의 전역 락 병목을 없애기 위해 도입된 멀티큐 블록 계층입니다. CPU 코어별 소프트웨어 큐와 장치 하드웨어 큐를 매핑해 수백만 IOPS를 확장합니다.',
    readRole: '요청을 발행한 CPU 코어 전용 소프트웨어 큐(blk_mq_ctx)에 request를 담아 락 경합 없이 병합한 뒤, 매핑된 하드웨어 디스패치 큐(blk_mq_hw_ctx)를 통해 NVMe 드라이버의 SQ로 전달합니다.',
    writeRole: '읽기와 동일한 멀티큐 경로를 타며, 쓰기 완료/오류 콜백, 타임아웃 감시, 태그(tag) 할당을 관리해 장치 큐 깊이(QD)를 제어합니다.',
    internals: [
      'blk_mq_ctx (CPU 코어별 Per-CPU 소프트웨어 큐)',
      'blk_mq_hw_ctx (NVMe HW Queue와 매핑되는 디스패치 큐)',
      'blk_mq_tag_set (동시 in-flight 요청 ID 태그 풀)',
      'IRQ affinity 및 blk-mq poll 지원',
    ],
    tools: ['ls /sys/block/nvme0n1/mq/', 'blktrace / blkparse', 'biolatency (eBPF)', 'iostat -xz 1'],
    peers: [
      { label: 'Legacy Single Queue (제거됨)', id: null },
      { label: 'I/O Scheduler', id: 'io-scheduler' },
      { label: 'NVMe Driver', id: 'nvme-driver' },
    ],
    pitfalls: [
      'iostat에서 %util이 100%에 가깝더라도 멀티큐 NVMe에서는 병렬 큐 여유가 남아 처리량이 더 오를 수 있습니다. await와 큐 깊이를 함께 봐야 합니다.',
    ],
    related: ['bio', 'io-scheduler', 'nvme-driver', 'other-drivers'],
  };

  /* -------------------------------------------------------------
   * NVMe Driver
   * ----------------------------------------------------------- */
  C['nvme-driver'] = {
    id: 'nvme-driver',
    title: 'NVMe Driver (nvme-pci · tcp · rdma · fc)',
    shortTitle: 'NVMe Drv',
    zone: 'Kernel Space',
    layers: ['L4'],
    axis: 'io',
    status: 'done',
    dataUnit: 'struct request -> NVMe SQE (PRP / SGL) + Doorbell',
    summary: 'blk-mq가 넘긴 범용 request를 NVMe 표준 명령어(SQE)로 변환해 컨트롤러의 Submission Queue에 기록하고 Doorbell을 울리는 커널 드라이버입니다.',
    readRole: 'bio_vec의 물리 페이지 목록을 PRP 또는 SGL 디스크립터로 변환해 NVMe READ 명령(SQE)에 담고 Doorbell을 씁니다. 완료 인터럽트(MSI-X) 또는 폴링이 오면 CQ를 비우고 bio 콜백을 호출합니다.',
    writeRole: 'NVMe WRITE(필요 시 FUA 플래그 포함) 또는 FLUSH 명령을 작성해 SQ에 넣고 Doorbell을 울립니다. 원격 스토리지라면 nvme-tcp/rdma/fc 전송 계층으로 패브릭에 보냅니다.',
    internals: [
      'nvme_queue_rq() -> NVMe SQE(64B) 작성',
      'PRP / SGL (물리 메모리 Scatter-Gather 주소 목록)',
      'MMIO Doorbell 레지스터 쓰기 (PCIe)',
      'nvme-pci (로컬) / nvme-tcp · nvme-rdma · nvme-fc (원격)',
    ],
    tools: ['nvme list', 'nvme smart-log /dev/nvme0n1', 'lspci -k', 'bpftrace tracepoint:nvme:*'],
    peers: [
      { label: 'SCSI · AHCI · virtio-blk', id: 'other-drivers' },
      { label: 'SPDK (유저 공간 NVMe 드라이버)', id: 'spdk' },
    ],
    pitfalls: [
      '로컬 PCIe SSD 외에도 네트워크 너머의 NVMe-oF(TCP/RDMA/FC)도 동일한 /dev/nvmeXnY 인터페이스로 노출됩니다.',
    ],
    related: ['blk-mq', 'dma-iommu', 'nvme-ssd', 'spdk'],
  };

  /* -------------------------------------------------------------
   * Other Drivers (SCSI / AHCI / virtio-blk)
   * ----------------------------------------------------------- */
  C['other-drivers'] = {
    id: 'other-drivers',
    title: 'SCSI (sd) · AHCI (SATA) · virtio-blk 드라이버',
    shortTitle: 'SCSI / SATA',
    zone: 'Kernel Space',
    layers: ['L4'],
    axis: 'io',
    status: 'done',
    dataUnit: 'struct request -> SCSI CDB / FIS / Virtqueue',
    summary: 'NVMe 이외의 저장 장치(SATA SSD, SAS, HDD, 클라우드 가상 디스크)를 제어하는 하위 커널 드라이버군입니다.',
    readRole: 'blk-mq의 request를 각 규격 명령(SCSI CDB, SATA FIS, virtio descriptor)으로 번역해 HBA나 하이퍼바이저에 전달합니다.',
    writeRole: '규격에 맞는 쓰기·동기화(SYNCHRONIZE CACHE 등) 명령을 전송하며, HDD의 경우 스케줄러 병합·정렬 효과가 NVMe보다 훨씬 큽니다.',
    internals: [
      'SCSI Mid-layer + sd 드라이버 (/dev/sdX)',
      'libata / ahci (SATA NCQ 최대 큐 깊이 32)',
      'virtio-blk (QEMU/KVM 가상화 환경 표준 블록 드라이버)',
      'usb-storage / mmc (외장 USB, SD/eMMC)',
    ],
    tools: ['lsscsi', 'smartctl -a /dev/sda', 'iostat -xz 1', 'lspci -v'],
    peers: [
      { label: 'NVMe Driver', id: 'nvme-driver' },
    ],
    pitfalls: [
      'Linux에서 SATA SSD/HDD는 libata가 내부적으로 SCSI 명령으로 에뮬레이션하기 때문에 /dev/sda 이름을 씁니다.',
    ],
    related: ['blk-mq', 'dma-iommu', 'nvme-ssd'],
  };

  /* -------------------------------------------------------------
   * PCIe · DMA Engine · IOMMU (IOTLB)
   * ----------------------------------------------------------- */
  C['dma-iommu'] = {
    id: 'dma-iommu',
    title: 'PCIe · DMA Engine · IOMMU (IOTLB)',
    shortTitle: 'DMA / IOMMU',
    zone: 'Hardware',
    layers: ['L5'],
    axis: 'bridge',
    status: 'done',
    dataUnit: 'IOVA -> IOMMU/IOTLB -> Physical Address (PA)',
    summary: 'CPU가 바이트를 직접 옮기지 않고 장치 DMA 엔진이 DRAM과 데이터를 주고받는 하드웨어 경로입니다. IOMMU는 장치용 MMU로서 주소 변환과 보안 격리를 담당합니다.',
    readRole: 'NVMe 컨트롤러가 PCIe 버스로 DMA Write 요청을 보내 DRAM(Page Cache 또는 O_DIRECT 고정 유저 버퍼)에 데이터를 직접 채웁니다. 주소는 IOMMU/IOTLB가 IOVA -> PA로 변환·검증합니다.',
    writeRole: 'NVMe 컨트롤러가 PCIe 버스로 DMA Read 요청을 보내 DRAM에서 데이터를 직접 읽어 가져갑니다. 전송이 끝나면 CQ에 결과를 쓰고 MSI-X 인터럽트로 CPU에 통지합니다.',
    internals: [
      'DMA Engine (PCIe Bus Master, CPU 복사 없이 대량 전송)',
      'IOMMU + IOTLB (CPU MMU/TLB의 장치 측 1:1 대칭)',
      'IOMMU Page Table (IOVA -> PA 매핑 및 DMA 격리)',
      'MSI-X 인터럽트 (CQ 완료를 CPU 코어에 통지)',
    ],
    tools: ['lspci -vv (LnkSta PCIe 대역폭)', 'dmesg | grep -i iommu', 'cat /proc/interrupts (nvme)', 'perf stat (PCIe/IMC)'],
    peers: [
      { label: 'CPU MMU (IOMMU 동급)', id: 'page-table' },
      { label: 'CPU TLB (IOTLB 동급)', id: 'tlb' },
      { label: '메모리 컨트롤러 (IMC)', id: null },
      { label: 'SPDK (VFIO + IOMMU)', id: 'spdk' },
    ],
    pitfalls: [
      'DMA가 CPU를 거치지 않으므로 DMA 도중 버퍼가 이동되면 메모리가 손상됩니다. 그래서 O_DIRECT는 GUP Pin을 사용합니다.',
      'CPU의 (MMU, TLB, Page Table)과 장치의 (IOMMU, IOTLB, IOMMU PT)는 정확히 1:1 대칭입니다.',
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
    related: ['nvme-driver', 'nvme-ssd', 'dram', 'tlb', 'spdk'],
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
          { title: '1. 드라이버가 DRAM에 고정 버퍼와 SQ 작성', detail: '커널 드라이버가 버퍼 주소(IOVA/PA)와 전송 길이를 DRAM의 SQ에 기록합니다.', nodes: ['cpu', 'dram'], edges: ['e-sq'], badges: [], symbols: ['SQ', 'PRP / SGL'] },
          { title: '2. CPU가 Doorbell 1회 쓰기 후 해제', detail: 'NVMe 레지스터에 새 SQ tail 번호만 쓰고 바로 다른 작업을 수행합니다.', nodes: ['cpu', 'nvme'], edges: ['e-db'], badges: ['b-db'], symbols: ['MMIO Doorbell'] },
          { title: '3. NVMe DMA 엔진이 전송 시작', detail: '컨트롤러 내부 DMA 엔진이 IOVA 주소로 PCIe 메모리 요청을 보냅니다.', nodes: ['nvme', 'iommu'], edges: ['e-dma-up'], badges: [], symbols: ['DMA Engine', 'IOVA'] },
          { title: '4. IOMMU & IOTLB 주소 변환 및 격리', detail: 'IOTLB에서 변환을 찾고(미스 시 IOMMU Page Table 탐색) 허용된 DRAM 프레임만 통과시킵니다.', nodes: ['iommu', 'iopt', 'dram'], edges: ['e-iopt', 'e-pa'], badges: [], symbols: ['IOMMU', 'IOTLB'] },
          { title: '5. CQ 기록 및 MSI-X 인터럽트', detail: '전송이 끝나면 CQ에 완료 엔트리를 쓰고 MSI-X 인터럽트로 CPU에 알립니다.', nodes: ['nvme', 'cpu', 'dram'], edges: ['e-irq'], badges: ['b-irq'], symbols: ['CQ', 'MSI-X'] },
        ],
      },
    ],
  };

  /* -------------------------------------------------------------
   * Physical DRAM
   * ----------------------------------------------------------- */
  C['dram'] = {
    id: 'dram',
    title: 'Physical DRAM (PFN 프레임)',
    shortTitle: 'DRAM',
    zone: 'Hardware',
    layers: ['L6'],
    axis: 'mem',
    status: 'done',
    dataUnit: 'Physical Address (PFN + Offset) -> DRAM Cell',
    summary: '모든 커널 자료구조(Page Table, Page Cache, slab)와 유저 버퍼(익명 RAM)가 동일한 물리 프레임(PFN) 풀 위에 공존하는 휘발성 메인 메모리입니다.',
    readRole: 'CPU(MMU/L1~L3 경유)와 장치(DMA/IOMMU 경유) 모두가 같은 DRAM 채널(IMC)을 공유해 데이터를 읽습니다. 대역폭과 지연은 메모리 채널·NUMA 노드 배치에 영향을 받습니다.',
    writeRole: 'Buffered Write는 이곳(Page Cache)에서 일단 끝납니다. O_DIRECT Write는 유저 버퍼 PFN에서 장치 DMA가 직접 바이트를 읽어갑니다.',
    internals: [
      'PFN (Page Frame Number, 보통 4KB 단위 물리 슬롯)',
      'Page Table · Page Cache · 유저 익명 RAM이 동일 DRAM에 공존',
      'IMC (Integrated Memory Controller) · NUMA 노드',
      '전원 차단 시 모든 내용 소실 (휘발성)',
    ],
    tools: ['free -h', 'numactl --hardware', 'dmidecode -t memory', 'perf stat -e imc/*'],
    peers: [
      { label: 'GPU HBM / VRAM', id: null },
      { label: 'CXL Memory', id: null },
      { label: 'NVMe SSD (비휘발성)', id: 'nvme-ssd' },
    ],
    pitfalls: [
      'Page Table과 Page Cache는 별도의 특수 칩이 아니라, 유저 프로그램 버퍼와 똑같은 일반 DRAM 칩 안에 들어 있습니다.',
    ],
    related: ['page-cache', 'page-table', 'tlb', 'dma-iommu'],
  };

  /* -------------------------------------------------------------
   * NVMe SSD & Storage Hardware
   * ----------------------------------------------------------- */
  C['nvme-ssd'] = {
    id: 'nvme-ssd',
    title: 'NVMe SSD (FTL · 내부 캐시 · NAND) & SATA/HDD',
    shortTitle: 'NVMe SSD',
    zone: 'Hardware',
    layers: ['L6'],
    axis: 'io',
    status: 'done',
    dataUnit: 'LBA -> FTL(L2P) -> Flash Die / Plane / Page',
    summary: '실제 데이터가 영구 저장되는 최하단 물리 매체입니다. SSD 내부에도 자체 컨트롤러, FTL(논리->물리 매핑), 내부 DRAM/SLC 캐시, Garbage Collection이 동작합니다.',
    readRole: 'SQ 명령의 LBA를 내부 FTL(L2P 테이블)로 물리 NAND 페이지 주소로 변환해 읽고, ECC 오류 보정 후 DMA로 호스트 DRAM에 돌려줍니다. 내부 GC나 읽기 재시도가 겹치면 꼬리 지연이 튈 수 있습니다.',
    writeRole: 'NAND 플래시는 덮어쓰기가 안 되므로 새 빈 블록에 기록하고 FTL을 갱신합니다(Out-of-place Update). 빠른 처리를 위해 내부 DRAM/SLC 쓰기 캐시를 먼저 쓸 수 있으며, 전원 차단 시 안전하려면 PLP 또는 호스트 Flush/FUA가 필요합니다.',
    internals: [
      'SSD 내부 FTL (L2P 매핑 테이블, Wear Leveling, Garbage Collection)',
      '내부 휘발성 DRAM 캐시 및 SLC 쓰기 버퍼',
      '멀티 채널 · 멀티 다이 NAND 플래시 병렬성',
      '호스트 FLUSH / FUA 명령으로 비휘발성 반영 보장',
    ],
    tools: ['nvme smart-log /dev/nvme0n1', 'smartctl -a /dev/nvme0n1', 'fio', 'iostat -xz 1'],
    peers: [
      { label: 'SATA SSD', id: null },
      { label: 'HDD (기계식 플래터/헤드)', id: null },
      { label: 'Physical DRAM (휘발성)', id: 'dram' },
    ],
    pitfalls: [
      '호스트 OS가 O_DIRECT로 Page Cache를 우회해도 SSD 내부의 휘발성 DRAM 쓰기 캐시와 SLC 버퍼는 장치 내부에서 별도로 동작합니다.',
      '디스크 사용률이 높거나 쓰기가 몰리면 SSD 내부 Garbage Collection 때문에 갑작스러운 지연 스파이크가 생길 수 있습니다.',
    ],
    related: ['nvme-driver', 'other-drivers', 'dma-iommu', 'o-direct'],
  };
})(window.LinuxIOStudy.CONCEPTS);

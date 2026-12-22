window.LinuxIOStudy = window.LinuxIOStudy || { CONCEPTS: {} };

window.LinuxIOStudy.CONCEPT_ORDER = [
  'buffered-io',
  'o-direct',
  'mmap',
  'io-uring',
  'spdk',
  'vma',
  'vfs',
  'page-table',
  'page-cache',
  'page-fault-gup',
  'fs-local',
  'fs-other',
  'raw-block',
  'device-mapper',
  'bio',
  'io-scheduler',
  'blk-mq',
  'nvme-driver',
  'other-drivers',
  'tlb',
  'dma-iommu',
  'dram',
  'nvme-ssd',
];

window.LinuxIOStudy.LAYER_META = [
  {
    layer: 'L1',
    name: '유저 API',
    sub: 'Syscall · 플래그',
    mem: {
      title: 'mmap() · brk/sbrk · mmap(ANON)',
      peers: '동급: mprotect · madvise · shmat (주소 공간 API)',
      links: ['mmap'],
      key: 'l1-mem',
    },
    io: {
      title: 'read()/write() · O_DIRECT · io_uring · SPDK',
      peers: '동급: O_SYNC · O_NONBLOCK · fsync · sendfile',
      links: ['buffered-io', 'o-direct', 'io-uring', 'spdk'],
      key: 'l1-io',
    },
  },
  {
    layer: 'L2',
    name: '커널 장부',
    sub: '추상화 객체',
    mem: {
      title: 'VMA (vm_area_struct) · mm_struct',
      peers: '동급: 코드 · 힙 · 스택 · mmap 구간 목록',
      links: ['vma'],
      key: 'l2-mem',
    },
    io: {
      title: 'VFS (struct file · inode · dentry)',
      peers: 'O_DIRECT 플래그 저장 · 파일 추상화 스위치보드',
      links: ['vfs'],
      key: 'l2-io',
    },
  },
  {
    layer: 'L3',
    name: '커널 DRAM',
    sub: '매핑 · 캐시',
    mem: {
      title: 'Page Table (PTE)',
      peers: '동급: IOMMU Page Table · EPT/NPT',
      links: ['page-table'],
      key: 'l3-mem',
    },
    io: {
      title: 'OS Page Cache / Buffer Cache',
      peers: '동급: dcache · icache · DB Buffer Pool',
      links: ['page-cache'],
      key: 'l3-io',
    },
  },
  {
    layer: 'L4',
    name: '하위 커널',
    sub: 'FS · Block · Drv',
    mem: {
      title: 'Page Fault · GUP (Pin) · kswapd',
      peers: '동급: Buddy/Slab 메모리 할당자',
      links: ['page-fault-gup'],
      key: 'l4-mem',
    },
    io: {
      title: 'FS · DM/RAID · BIO · Sched · blk-mq · Drv',
      peers: 'SPDK는 이 계층 전체를 우회함',
      links: ['fs-local', 'fs-other', 'raw-block', 'device-mapper', 'bio', 'io-scheduler', 'blk-mq', 'nvme-driver', 'other-drivers'],
      key: 'l4-io',
    },
  },
  {
    layer: 'L5',
    name: '하드웨어',
    sub: 'CPU · 칩셋',
    mem: {
      title: 'CPU MMU · TLB (~1ns) · L1~L3',
      peers: '동급: IOTLB · BTB · µop Cache',
      links: ['tlb'],
      key: 'l5-mem',
    },
    io: {
      title: 'PCIe · DMA Engine · IOMMU (IOTLB)',
      peers: '동급: 메모리 컨트롤러(IMC) · MSI-X',
      links: ['dma-iommu'],
      key: 'l5-io',
    },
  },
  {
    layer: 'L6',
    name: '물리 매체',
    sub: 'RAM · SSD',
    mem: {
      title: 'Physical DRAM (PFN 프레임)',
      peers: '동급: GPU HBM/VRAM · CXL Memory',
      links: ['dram'],
      key: 'l6-mem',
    },
    io: {
      title: 'NVMe SSD (FTL · 내부 캐시) · SATA · HDD',
      peers: '동급: SAS/SATA SSD · HDD · NVMe-oF',
      links: ['nvme-ssd'],
      key: 'l6-io',
    },
  },
];

window.LinuxIOStudy.getConceptList = function () {
  var C = window.LinuxIOStudy.CONCEPTS;
  return window.LinuxIOStudy.CONCEPT_ORDER
    .map(function (id) { return C[id]; })
    .filter(Boolean);
};

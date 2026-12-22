window.LinuxIOStudy = window.LinuxIOStudy || { CONCEPTS: {} };

window.LinuxIOStudy.CONCEPT_ORDER = [
  'buffered-io',
  'o-direct',
  'mmap',
  'io-uring',
  'spdk',
  'vfs',
  'vma',
  'page-cache',
  'page-table',
  'page-fault-gup',
  'fs-block',
  'tlb',
  'dma-iommu',
  'dram-nvme',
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
      title: 'read()/write() · O_DIRECT · io_uring',
      peers: '동급: O_SYNC · O_NONBLOCK · fsync · sendfile',
      links: ['buffered-io', 'o-direct', 'io-uring', 'spdk'],
      key: 'l1-io',
    },
  },
  {
    layer: 'L2',
    name: '커널 장부',
    sub: '추상화 계층',
    mem: {
      title: 'VMA (vm_area_struct) · mm_struct',
      peers: '동급: 코드 · 힙 · 스택 · mmap 구간 목록',
      links: ['vma'],
      key: 'l2-mem',
    },
    io: {
      title: 'VFS (struct file · inode · dentry)',
      peers: 'O_DIRECT 플래그 저장 · 파일 추상화 계층',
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
      title: 'OS Page Cache',
      peers: '동급: dcache · icache · Buffer Cache · DB Buffer Pool',
      links: ['page-cache'],
      key: 'l3-io',
    },
  },
  {
    layer: 'L4',
    name: '하위 커널',
    sub: 'FS · 드라이버',
    mem: {
      title: 'Page Fault · GUP (pin_user_pages)',
      peers: '동급: kswapd(회수) · Buddy/Slab 할당자',
      links: ['page-fault-gup'],
      key: 'l4-mem',
    },
    io: {
      title: 'Filesystem -> Block -> NVMe drv',
      peers: '동급: ext4/XFS · blk-mq · ahci/scsi (SPDK만 우회)',
      links: ['fs-block'],
      key: 'l4-io',
    },
  },
  {
    layer: 'L5',
    name: '하드웨어',
    sub: 'CPU · 칩셋',
    mem: {
      title: 'TLB (~1ns) · MMU',
      peers: '동급: L1/L2/L3 CPU Cache · IOTLB · BTB',
      links: ['tlb'],
      key: 'l5-mem',
    },
    io: {
      title: 'NVMe DMA 엔진 · IOMMU · PCIe',
      peers: '동급: 메모리 컨트롤러(IMC) · IOTLB',
      links: ['dma-iommu'],
      key: 'l5-io',
    },
  },
  {
    layer: 'L6',
    name: '물리 매체',
    sub: 'RAM · SSD',
    mem: {
      title: '물리 DRAM (PFN 프레임)',
      peers: '동급: HBM/VRAM · CXL Memory',
      links: ['dram-nvme'],
      key: 'l6-mem',
    },
    io: {
      title: 'NVMe SSD (FTL · 내부 DRAM/SLC 캐시)',
      peers: '동급: SATA SSD · HDD',
      links: ['dram-nvme'],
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

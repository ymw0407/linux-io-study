# linux-io-study

**Thomas-Krenn Linux Storage Stack Diagram**과 **Brendan Gregg의 Linux I/O Stack** 구조를 참고해, `USER SPACE -> KERNEL SPACE -> HARDWARE` 전체 스택을 클릭형 SVG 다이어그램으로 정리한 공개 학습 페이지입니다.

- 공개 페이지: http://blog.sinav.cloud/linux-io-study/
- 저장소: https://github.com/ymw0407/linux-io-study

## 주요 기능

- **실제 Linux Storage I/O Stack 다이어그램**: VFS, Page Cache, Direct I/O·GUP 분기, Disk FS(`ext4/XFS/Btrfs/F2FS`), 스택·네트워크 FS(`FUSE/Overlay/NFS`), Raw Block Device, Device Mapper(`LVM/dm-crypt/MD RAID`), `blk-mq`(`BIO` · `Scheduler` · `SW/HW Queues`), `NVMe` / `SCSI·AHCI·virtio-blk` 드라이버, `PCIe·DMA·IOMMU(IOTLB)`, `DRAM`, `NVMe SSD`, 그리고 오른쪽 **SPDK Kernel Bypass** 레인까지 한눈에 배치했습니다.
- **6개 경로 × READ / WRITE 추적**: `Buffered I/O`, `O_DIRECT`, `mmap`, `io_uring`, `Raw Dev`, `SPDK` 총 12개 시나리오를 단계별로 추적할 수 있습니다.
- **좌우 분할 상세 인스펙터**: 다이어그램의 아무 박스나 클릭하면 오른쪽 패널에서 **READ 시 역할 / WRITE 시 역할 / 데이터 변환 단위 / 내부 커널 구조 / 실전 관측 도구 / 동급 짝꿍 / 주의 포인트 / 미니 SVG 시뮬레이터 / 개인 메모**를 바로 확인할 수 있습니다.
- **개념 사전(23개) & 6계층 동급표**: 검색, 계층 필터, 완료 체크, `localStorage` 기반 개인 메모 및 Markdown 복사를 지원합니다.

## 폴더 구조

```text
linux-io-study/
  .nojekyll
  index.html
  styles.css
  README.md
  js/
    concepts/
      io-paths.js       # POSIX read/write, O_DIRECT, mmap, io_uring, SPDK
      memory-cache.js   # VMA, Page Table, Page Cache, Page Fault/GUP, TLB/MMU
      storage-stack.js  # VFS, FS, Raw, DM/RAID, BIO, Sched, blk-mq, Drivers, DMA/IOMMU, DRAM, SSD
      index.js          # 23개 개념 순서, 6계층 메타데이터
    pipeline.js         # 전체 Linux Storage I/O Stack SVG 및 12개 추적 시나리오
    app.js              # 분할 인스펙터, 탭 전환, 시뮬레이터 제어, 메모, 검색/필터
```

## 로컬 미리보기

외부 빌드 도구나 CDN 없이 순수 HTML/CSS/JS로 동작합니다.

```bash
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 접속
```

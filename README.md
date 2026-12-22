# linux-io-study

Linux의 `READ` / `WRITE` 전체 데이터 경로와 가상 메모리(`Page Table`, `TLB`), 캐시(`OS Page Cache`), I/O 인터페이스(`Buffered I/O`, `O_DIRECT`, `mmap`, `io_uring`, `SPDK`), 하드웨어 계층(`DMA`, `IOMMU`, `NVMe SSD`)을 단계별 SVG 다이어그램으로 하나씩 정리해 나가는 공개 학습 페이지입니다.

- 공개 페이지: https://ymw0407.github.io/linux-io-study/
- 저장소: https://github.com/ymw0407/linux-io-study

## 주요 기능

- **전체 READ / WRITE 파이프라인 시뮬레이터**: `Buffered I/O`, `O_DIRECT`, `mmap`, `io_uring + O_DIRECT`, `SPDK` 5가지 모드의 읽기·쓰기 전체 흐름을 6계층 × 2축 지도 위에서 단계별로 추적할 수 있습니다.
- **노드 클릭 상세 학습**: 파이프라인의 어떤 노드를 눌러도 해당 개념의 단계별 미니 SVG 시뮬레이터, 동급 짝꿍, 오개념 포인트가 바로 열립니다.
- **6계층 동급 비교표**: `L1` 유저 API부터 `L6` 물리 매체까지 가상 메모리 축과 스토리지 I/O 축의 동급 요소들을 필터(`전체 보기`, `O_DIRECT 경로`, `mmap 경로`, `캐시만 비교`)로 비교할 수 있습니다.
- **개념 라이브러리 & 개인 메모**: 검색, 계층 필터, 학습 완료 체크, 개념별 개인 메모(브라우저 `localStorage` 저장 및 Markdown 복사)를 지원합니다.

## 폴더 구조

```text
linux-io-study/
  .nojekyll
  index.html
  styles.css
  README.md
  js/
    concepts/
      io-paths.js       # Buffered I/O, O_DIRECT, mmap, io_uring, SPDK
      memory-cache.js   # OS Page Cache, Page Table, TLB & Shootdown
      kernel-hw.js      # DMA/IOMMU 및 확장 예정 개념(VFS, VMA, GUP, Block, DRAM/NVMe)
      index.js          # 개념 순서, 6계층 메타데이터, 조회 헬퍼
    pipeline.js         # 마스터 READ / WRITE 6계층 SVG 및 10개 시나리오 정의
    app.js              # 탭 전환, 시뮬레이터 제어, 메모, 검색/필터
```

## 로컬 미리보기

외부 빌드 도구나 CDN 없이 순수 HTML/CSS/JS로 동작합니다.

```bash
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 접속
```

## 새 개념 추가하거나 확장하기

1. `js/concepts/` 아래의 파일 중 하나(또는 새 JS 파일)에서 `window.LinuxIOStudy.CONCEPTS['새-id'] = { ... }` 형태로 항목을 등록합니다.
2. 새 JS 파일을 추가했다면 `index.html`의 `js/concepts/index.js` 앞쪽에 `<script src="js/concepts/새파일.js"></script>`를 한 줄 추가합니다.
3. `js/concepts/index.js`의 `CONCEPT_ORDER` 배열에 `'새-id'`를 넣으면 개념 라이브러리와 검색에 자동으로 표시됩니다.
4. `status: 'draft'`로 둔 항목(`vfs`, `vma`, `page-fault-gup`, `fs-block`, `dram-nvme`)에 `scenarios` 배열(SVG + `steps`)을 채우고 `status: 'done'`으로 바꾸면 인터랙티브 시뮬레이터가 바로 활성화됩니다.

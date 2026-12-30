import { useRef, useState } from 'react';
import { BusinessScene } from '../components/home/BusinessScene';
import { CapabilityExplorer } from '../components/home/CapabilityExplorer';
import { DivisionPathways } from '../components/home/DivisionPathways';
import { ExploreScreensAndDiscovery } from '../components/home/ExploreScreensAndDiscovery';
import { HomeHero } from '../components/home/HomeHero';
import { OneHouseScene } from '../components/home/OneHouseScene';
import { ProductSceneModal, type SceneCaptureId } from '../components/home/ProductSceneModal';
import { TownScene } from '../components/home/TownScene';

export function HomePage() {
  const [modalCaptureId, setModalCaptureId] = useState<SceneCaptureId | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const openModal = (id: SceneCaptureId, trigger: HTMLElement | null) => {
    returnFocusRef.current = trigger;
    setModalCaptureId(id);
  };

  return (
    <div className="fy-home bg-[var(--paper)] text-[var(--text)]">
      <HomeHero />
      <DivisionPathways />
      <OneHouseScene onOpenModal={openModal} />
      <TownScene onOpenModal={openModal} />
      <BusinessScene onOpenModal={openModal} />
      <ExploreScreensAndDiscovery onOpenModal={openModal} />
      <CapabilityExplorer />
      <ProductSceneModal
        captureId={modalCaptureId}
        returnFocusRef={returnFocusRef}
        onClose={() => setModalCaptureId(null)}
      />
    </div>
  );
}

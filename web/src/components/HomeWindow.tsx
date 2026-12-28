import Image from 'next/image';
import Link from 'next/link';
import achDark from '@/assets/home/ach-dark.jpg';
import achLight from '@/assets/home/ach-light.jpg';
import recapDark from '@/assets/home/recap-dark.jpg';
import recapLight from '@/assets/home/recap-light.jpg';
import { useCopy } from './useLocale';

/**
 * The product itself, as screenshots of the sample recap (/sample) in the visitor's theme: its top in
 * a browser frame, and its achievements laid over the corner. A link to the real thing. Retake them
 * from /sample when the recap changes, without the days-left line, which dates them.
 */
export function HomeWindow() {
  const c = useCopy();
  return (
    <Link href="/sample" className="gw-shots">
      <div className="gw-shots-stage">
        <div className="gw-shots-main">
          <div className="gw-shots-bar" aria-hidden="true"><i /><i /><i /></div>
          <Image className="gw-shot-light" src={recapLight} alt={c.winAlt} sizes="(max-width: 820px) 100vw, 640px" placeholder="blur" />
          <Image className="gw-shot-dark" src={recapDark} alt={c.winAlt} sizes="(max-width: 820px) 100vw, 640px" placeholder="blur" />
        </div>
        <div className="gw-shots-side" aria-hidden="true">
          <Image className="gw-shot-light" src={achLight} alt="" sizes="(max-width: 820px) 60vw, 260px" />
          <Image className="gw-shot-dark" src={achDark} alt="" sizes="(max-width: 820px) 60vw, 260px" />
        </div>
      </div>
      <p className="gw-shots-cap">{c.winCaption} <span className="gw-ext">{c.seeSample} →</span></p>
    </Link>
  );
}

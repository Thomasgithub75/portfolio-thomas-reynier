import CaseLayout, { CaseHeader, IllustrationItem, MissionBanner, Quote, CaseCta, OtherProjects } from '../layouts/CaseLayout';

// Version courte (2026-12-22) : 2 missions, 2 parties chacune.
const TOC = [
  { id: 'contexte', label: 'Contexte' },
  { mission: 'Mission 01' },
  { id: 'audit', label: '01 — Audit' },
  { id: 'design-system-unifie', label: '02 — Design System' },
  { mission: 'Mission 02' },
  { id: 'ux-design', label: '01 — UX Research' },
  { id: 'ia-ready', label: '02 — Process IA Ready' },
  { id: 'retenir', label: 'Ce que j’en retiens' },
  { id: 'recommandation', label: 'Recommandation' },
];

export default function CaseWeborama() {
  return (
    <CaseLayout title="Weborama" tocItems={TOC}>
      <CaseHeader
        tags={['Design System','Atomic Design','Variables & Tokens','Figma Make','AI Ready','UX Design']}
        logo="/images/logo-weborama.svg"
        headline="−80 % de composants : un Design System commun pour 4 applications SaaS"
        cover="/images/weborama-final-1.jpg"
        coverAlt="Design System unifié de Weborama"
        title="Weborama"
        readingTime="~4 min"
        intro="Weborama est une AdTech spécialisée dans la data et l'IA sémantique. J'ai unifié le Design System de ses 4 applications, puis conçu une nouvelle application SaaS avec un Design System que l'IA sait lire."
        brief={[
          ['Rôle', 'Design System Manager, en lien avec le Lead Designer'],
          ['Équipe', '3 designers et 3 développeurs en atelier'],
          ['Durée', '17 mois'],
          ['Outils', 'Figma, Zeroheight, Storybook, Figma Make'],
        ]}
        stats={[
          ["2", "Design Systems livrés"],
          ["−80%", "de composants après rationalisation"],
          ["195", "variants créés pour les 4 applications"],
          ["100%", "prototypes IA conformes au Design System"],
        ]}
        summary={{
          challenge: '4 outils SaaS sans Design System commun : composants dupliqués, nommages divergents, livraison ralentie.',
          solution: "Audit de 974 composants, ateliers avec designers et devs, un DS en Atomic Design, puis un process IA Ready avec Figma Make.",
          result: '2 Design Systems livrés, −80 % de composants, 100 % des prototypes IA conformes au DS.',
        }}
      />

      <div className="container">
        <div className="illustrations-section">
          <p className="illustrations-label">Livrables</p>
          <div className="illustrations-grid">
            <IllustrationItem src="/images/weborama-final-1.jpg" caption="Design System unifié — 4 applications SaaS"/>
            <IllustrationItem src="/images/weborama-final-3.jpg" caption="Template créé dans le Design System"/>
            <IllustrationItem src="/images/weborama-final-2.jpg" caption="Génération d'audience par IA"/>
          </div>
        </div>

        <div className="case-section no-border" id="contexte">
          <p className="sec-label sec-label-plain">Contexte</p>
          <div className="sec-body">
            <h2>Deux missions, une continuité</h2>
            <p>Weborama développait 4 outils SaaS sans Design System commun : incohérences visuelles, friction entre designers et développeurs, livraison ralentie.</p>
            <p>Une fois le Design System en place, Weborama a voulu lancer un nouvel outil à partir des prototypes Figma Make de ses équipes Produit et Commerciales. Je l'ai conçu de la recherche UX jusqu'au Design System lu par l'IA, en lien avec le Lead Designer.</p>
          </div>
        </div>

        <MissionBanner label="Mission 01" title="Un Design System commun pour 4 applications SaaS" desc="Audit de l'existant, Design System en Atomic Design, puis de nouvelles fonctionnalités conçues sur sa base."/>

        <div className="case-section" id="audit">
          <div className="sec-label"><span className="sec-label-num">01</span><span className="sec-label-step">Audit</span></div>
          <div className="sec-body">
            <h2>4 bibliothèques, zéro cohérence</h2>
            <p>J'ai audité les 4 bibliothèques Figma : <strong>974 composants</strong>, dupliqués d'une application à l'autre, avec des nommages divergents.</p>
            <p>En ateliers, <strong>3 designers et 3 développeurs</strong> ont statué sur chaque composant : garder, fusionner ou supprimer. Ces sessions ont aussi aligné les équipes sur l'Atomic Design et les variables.</p>
            <ul className="result-list">
              <li>974 composants audités sur 4 applications</li>
              <li>−80 % de composants après rationalisation</li>
            </ul>
            <div className="illustrations-grid-1" style={{marginTop:24}}>
              <IllustrationItem src="/images/weborama-audit-1.jpg" caption="Atelier de co-construction — unification des composants Badge et Tag"/>
            </div>
          </div>
        </div>

        <div className="case-section" id="design-system-unifie">
          <div className="sec-label"><span className="sec-label-num">02</span><span className="sec-label-step">Design System</span></div>
          <div className="sec-body">
            <h2>Une source de vérité pour les 4 applications</h2>
            <p>J'ai conçu le Design System de zéro, en Atomic Design : des variables avec un mode de couleur par application, des composants connectés à ces variables, et des templates pour concevoir vite.</p>
            <ul className="result-list">
              <li>175 variables en 5 collections · 4 modes de couleur</li>
              <li>24 composants · 195 variants</li>
              <li>7 templates réutilisables</li>
              <li>Documenté dans Zeroheight (design) et Storybook (développement)</li>
            </ul>
            <p style={{marginTop:16}}><strong>Exemple</strong> : un parcours pour exporter des données vers des destinations externes (S3, Yandex…), conçu en 2 étapes avec les templates du DS, sans brique à recréer.</p>
            <div className="illustrations-grid-2" style={{marginTop:24}}>
              <IllustrationItem src="/images/weborama-ds-avant.jpg" caption="Bibliothèque de composants — avant"/>
              <IllustrationItem src="/images/weborama-ds-unifie-1.jpg" caption="Design System unifié — après"/>
            </div>
          </div>
        </div>

        <MissionBanner label="Mission 02" title="Une nouvelle application SaaS" desc="Recherche UX, puis un Design System que l'IA lit pour prototyper vite."/>

        <div className="case-section" id="ux-design">
          <div className="sec-label"><span className="sec-label-num">01</span><span className="sec-label-step">UX Research</span></div>
          <div className="sec-body">
            <h2>Comprendre avant de concevoir</h2>
            <p>J'ai analysé les prototypes des équipes Produit et Commerciales, benchmarké les outils concurrents, puis conçu le parcours final avec les équipes.</p>
            <ul className="result-list">
              <li>100 % des propositions acceptées par les équipes Produit et Commerciale</li>
              <li>3 écrans supprimés, sans perte de fonctionnalité</li>
            </ul>
            <div className="illustrations-grid-1" style={{marginTop:24}}>
              <IllustrationItem src="/images/weborama-ux-1.jpg" caption="Analyse des parcours et des frictions"/>
            </div>
          </div>
        </div>

        <div className="case-section" id="ia-ready">
          <div className="sec-label"><span className="sec-label-num">02</span><span className="sec-label-step">Process IA Ready</span></div>
          <div className="sec-body">
            <h2>Un Design System que l'IA sait lire</h2>
            <p>J'ai écrit le Design System sous forme de fichiers que Figma Make lit : un guide d'usage, une fiche par composant, les variables. L'IA génère alors des prototypes conformes au DS au lieu d'inventer.</p>
            <ul className="result-list">
              <li>1 guide d'usage, 8 fiches composants, 4 collections de variables</li>
              <li>100 % des prototypes générés conformes au Design System</li>
              <li>De plusieurs jours à quelques heures pour un prototype</li>
            </ul>
            <p style={{marginTop:16}}><strong>Exemple</strong> : la génération d'audience à partir d'un brief en langage naturel. L'IA produit une persona, estime le volume et écrit les règles de segmentation, sans outil tiers.</p>
            <div className="illustrations-grid-2" style={{marginTop:24}}>
              <IllustrationItem src="/images/weborama-ideation-2.jpg" caption="Génération d'audience par IA — saisie du brief" noZoom/>
              <IllustrationItem src="/images/weborama-ideation-3.jpg" caption="Résultat de la génération d'audience" noZoom/>
            </div>
          </div>
        </div>

        <div className="case-section" id="retenir">
          <p className="sec-label sec-label-plain">Ce que j’en retiens</p>
          <div className="sec-body">
            <h2>Un Design System se décide à plusieurs</h2>
            <p>Les ateliers avec les développeurs ont compté autant que les maquettes : un composant validé ensemble est un composant adopté. Et un DS bien écrit sert deux fois, aux équipes puis à l'IA.</p>
          </div>
        </div>

        <div className="case-section" id="recommandation">
          <p className="sec-label sec-label-plain">Recommandation</p>
          <div className="sec-body">
            <Quote
              text="« En tant que Product Designer, Thomas a su faire de l'IA un véritable allié stratégique, l'intégrant avec maîtrise dans ses méthodes de conception pour créer des produits plus intelligents, optimiser les parcours utilisateurs et renforcer durablement la performance des produits Weborama. »"
              avatar="/images/avatar-donia.png"
              name="Donia Ben Ghorbal"
              role="Lead Product Designer · Weborama"
            />
          </div>
        </div>
      </div>

      <CaseCta/>
      <OtherProjects projects={[
        { href:'/case/pepyte', thumb:'/images/thumb-pepyte.webp', logo:'/images/logo-pepyte.svg', role:'Product Designer', roleClass:'', duration:'26 mois', name:'Pepyte', desc:"Un matching candidats conçu avec 15 recruteurs : 12 critères clairs et un score qu’ils comprennent.", tags:['UX Research','Entretiens','Figma'] },
      ]}/>
    </CaseLayout>
  );
}

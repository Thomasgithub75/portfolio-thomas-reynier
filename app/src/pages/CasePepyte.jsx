import CaseLayout, { CaseHeader, IllustrationItem, Quote, CaseCta, OtherProjects } from '../layouts/CaseLayout';

// Version courte (2026-12-22) : 4 parties.
const TOC = [
  { id: 'contexte', label: 'Contexte' },
  { id: 'recherche', label: '01 — Recherche' },
  { id: 'formulaires', label: '02 — Formulaires' },
  { id: 'regles', label: '03 — Règles de matching' },
  { id: 'parcours', label: '04 — Parcours et tests' },
  { id: 'retenir', label: 'Ce que j’en retiens' },
  { id: 'recommandations', label: 'Recommandations' },
];

export default function CasePepyte() {
  return (
    <CaseLayout title="Pepyte" tocItems={TOC}>
      <CaseHeader
        tags={['UX Research','Entretiens','Questionnaires','Prototypage','UX/UI Design','Matching']}
        logo="/images/logo-pepyte.svg"
        headline="12 critères de matching définis avec 15 recruteurs, de la recherche à l'interface"
        cover="/images/pepyte-screen-3.jpg"
        coverAlt="Fonctionnalité de matching de Pepyte"
        title="Pepyte"
        readingTime="~4 min"
        intro="Pepyte est une plateforme SaaS B2B de recrutement pour les startups et entreprises tech. J'ai mené la recherche utilisateur, restructuré les formulaires et conçu la fonctionnalité de matching entre offres et candidats."
        brief={[
          ['Rôle', 'Product Designer'],
          ['Recherche', '10 entretiens, 15 recruteurs impliqués'],
          ['Durée', '26 mois'],
          ['Outils', 'Figma, Notion, Supernova, Jira'],
        ]}
        stats={[
          ["15", "recruteurs impliqués en recherche"],
          ["10", "champs prioritaires intégrés aux formulaires"],
          ["12", "critères de matching définis"],
          ["1", "fonctionnalité conçue de bout en bout"],
        ]}
        summary={{
          challenge: "Un matching fait à la main, selon l'expérience de chaque recruteur, et des formulaires incomplets.",
          solution: 'Audit des formulaires, 10 entretiens, ateliers de co-création, puis un parcours de matching testé avec les recruteurs.',
          result: '10 champs prioritaires intégrés, 12 critères de matching définis, une fonctionnalité conçue de bout en bout.',
        }}
      />

      <div className="container">
        <div className="illustrations-section">
          <p className="illustrations-label">Maquettes finales</p>
          <div className="illustrations-grid">
            <IllustrationItem src="/images/pepyte-screen-1.jpg" caption="Nouveau formulaire candidat"/>
            <IllustrationItem src="/images/pepyte-screen-2.jpg" caption="Nouveau menu de personnalisation"/>
            <IllustrationItem src="/images/pepyte-screen-3.jpg" caption="Nouvelle fonctionnalité de matching"/>
          </div>
        </div>

        <div className="case-section no-border" id="contexte">
          <p className="sec-label sec-label-plain">Contexte</p>
          <div className="sec-body">
            <h2>Un matching fait à la main</h2>
            <p>Chaque recruteur rapprochait offres et candidats selon sa propre expérience, sans règles communes. Et les formulaires, incomplets, ne permettaient pas d'automatiser ce rapprochement.</p>
          </div>
        </div>

        <div className="case-section" id="recherche">
          <div className="sec-label"><span className="sec-label-num">01</span><span className="sec-label-step">Recherche</span></div>
          <div className="sec-body">
            <h2>Partir de ce que font les recruteurs</h2>
            <p>J'ai inventorié les <strong>62 champs</strong> des 3 formulaires (Candidat, Offre, Entreprise) et benchmarké LinkedIn, Welcome to the Jungle et les ATS du marché.</p>
            <p>Puis j'ai mené <strong>10 entretiens</strong> avec observation : chaque recruteur montrait son outil en conditions réelles. Tous les champs repérés ont été soumis à <strong>15 recruteurs</strong> dans un questionnaire : obligatoire, optionnel ou sans avis.</p>
            <ul className="result-list">
              <li>18 nouveaux champs repérés en entretien, dont 8 absents du benchmark</li>
              <li>10 champs prioritaires retenus, sur la base des réponses, pas d'hypothèses internes</li>
            </ul>
            <div className="illustrations-grid-2" style={{marginTop:24}}>
              <IllustrationItem src="/images/pepyte-audit-1.jpg" caption="Analyse de l'existant"/>
              <IllustrationItem src="/images/pepyte-recherche-1.jpg" caption="Entretien individuel" bg="#111"/>
            </div>
          </div>
        </div>

        <div className="case-section" id="formulaires">
          <div className="sec-label"><span className="sec-label-num">02</span><span className="sec-label-step">Formulaires</span></div>
          <div className="sec-body">
            <h2>Des formulaires plus rapides à remplir</h2>
            <p>J'ai intégré les 10 champs prioritaires et revu la saisie :</p>
            <ul className="result-list">
              <li><strong>Une navigation latérale</strong> entre les rubriques, pour suivre sa progression</li>
              <li><strong>Des pills</strong> à la place des listes déroulantes quand il y a peu de choix</li>
              <li><strong>Des suggestions</strong> sous les listes conservées : les 3 langues les plus renseignées en raccourci</li>
              <li><strong>Un menu de personnalisation</strong> : chaque recruteur affiche les champs utiles à son process</li>
            </ul>
            <div className="illustrations-grid-2" style={{marginTop:24}}>
              <IllustrationItem src="/images/pepyte-formulaire-1.jpg" caption="Nouveau formulaire candidat"/>
              <IllustrationItem src="/images/pepyte-formulaire-2.jpg" caption="Menu de personnalisation"/>
            </div>
          </div>
        </div>

        <div className="case-section" id="regles">
          <div className="sec-label"><span className="sec-label-num">03</span><span className="sec-label-step">Règles de matching</span></div>
          <div className="sec-body">
            <h2>Rendre explicite un savoir-faire implicite</h2>
            <p>En atelier, chaque recruteur a listé ses critères (séniorité, secteur, rémunération, langues…) puis les a classés : <strong>Essentiel, Important, Bonus, Red flag éliminatoire</strong> ou <strong>non éliminatoire</strong>.</p>
            <p>J'en ai tiré une grille de score pondérée. Les recruteurs ont défini les règles eux-mêmes : le score affiché, ils le comprennent.</p>
            <ul className="result-list">
              <li>12 critères hiérarchisés et pondérés, dont 3 d'exclusion automatique</li>
              <li>Un seuil minimal de correspondance, défini avec les équipes</li>
            </ul>
            <div className="illustrations-grid-1" style={{marginTop:24}}>
              <IllustrationItem src="/images/pepyte-atelier-1.jpg" caption="Atelier d'identification et de hiérarchisation des critères" noZoom/>
            </div>
          </div>
        </div>

        <div className="case-section" id="parcours">
          <div className="sec-label"><span className="sec-label-num">04</span><span className="sec-label-step">Parcours et tests</span></div>
          <div className="sec-body">
            <h2>Décider vite, sans interpréter</h2>
            <p>Le parcours tient en <strong>3 étapes</strong> : choisir l'offre, lire les candidats triés par score, ajouter ou rejeter depuis la liste. Les critères remplis sont mis en avant, les autres atténués.</p>
            <p>Les tests avec les recruteurs ont mené à trois ajustements :</p>
            <ul className="result-list">
              <li><strong>Un seuil assoupli</strong> : trop strict, il écartait des profils pertinents</li>
              <li><strong>Les critères de l'offre affichés</strong> à côté des résultats, pour juger en contexte</li>
              <li><strong>Une liste plus lisible</strong> : critères non remplis grisés et placés en fin de liste</li>
            </ul>
            <div className="illustrations-grid" style={{marginTop:24}}>
              <IllustrationItem src="/images/pepyte-matching-1.jpg" caption="1. Sélection de l'offre"/>
              <IllustrationItem src="/images/pepyte-matching-2.jpg" caption="2. Résultats triés par score"/>
              <IllustrationItem src="/images/pepyte-matching-3.jpg" caption="3. Profil du candidat"/>
            </div>
            <div className="illustrations-grid-2" style={{marginTop:16}}>
              <IllustrationItem src="/images/pepyte-avant.jpg" caption="Avant les tests"/>
              <IllustrationItem src="/images/pepyte-apres.jpg" caption="Après les tests"/>
            </div>
          </div>
        </div>

        <div className="case-section" id="retenir">
          <p className="sec-label sec-label-plain">Ce que j’en retiens</p>
          <div className="sec-body">
            <h2>Un score n'est adopté que s'il est compris</h2>
            <p>Le matching repose sur des règles écrites avec les recruteurs, pas sur une formule imposée. C'est ce qui le rend lisible, et utilisé.</p>
          </div>
        </div>

        <div className="case-section" id="recommandations">
          <p className="sec-label sec-label-plain">Recommandations</p>
          <div className="sec-body">
            <Quote
              text="« Thomas a grandement amélioré notre plateforme. Il a su comprendre les besoins des utilisateurs et collaborer efficacement avec notre équipe de développement. Nous avons obtenu une augmentation importante de la satisfaction des utilisateurs et de l'efficacité des processus de recrutement. »"
              avatar="/images/avatar-antoine.png"
              name="Antoine Girard"
              role="Co-CEO & Co-Founder · Pepyte"
            />
            <Quote
              text="« Thomas est un Product Designer motivé, combinant une capacité de travail impressionnante à une positivité contagieuse. Son dévouement et son optimisme inspirent toute l'équipe. Fortement recommandé. »"
              avatar="/images/avatar-alexis.png"
              name="Alexis Vaysse"
              role="Co-CEO & Co-Founder · Pepyte"
            />
          </div>
        </div>
      </div>

      <CaseCta/>
      <OtherProjects projects={[
        { href:'/case/weborama', thumb:'/images/thumb-weborama.webp', logo:'/images/logo-weborama.svg', role:'Design System Manager', roleClass:'role-weborama', duration:'16 mois', name:'Weborama', desc:"2 Design Systems, process AI Ready et idéation via Figma Make — 4 équipes alignées sur une source unique.", tags:['Design System','Figma Make','AI Ready'] },
      ]}/>
    </CaseLayout>
  );
}

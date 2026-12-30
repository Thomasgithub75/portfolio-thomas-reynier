import { useState } from 'react';
import { Text } from '@astryxdesign/core/Text';
import { HStack } from '@astryxdesign/core/Layout';
import AccessGate from '../components/AccessGate/AccessGate';
import CaseLayout, { CaseHeader, IllustrationItem, CaseCta, OtherProjects } from '../layouts/CaseLayout';
import './CasePepyteSignature.css';

const TOC = [
  { id: 'contexte', label: 'Contexte' },
  { id: 'probleme', label: '01 · Le problème' },
  { id: 'iterations', label: '02 · Les tentatives' },
  { id: 'pivot', label: "03 · L'insight décisif" },
  { id: 'logique', label: '04 · Comment ça marche' },
  { id: 'decisions', label: '05 · Les arbitrages' },
  { id: 'resultats', label: '06 · Avant / Après' },
  { id: 'apprentissages', label: "Ce que j'en retiens" },
];

function CaseGate({ onUnlock }) {
  return (
    <AccessGate
      bgImage="/images/pepyte-sig-apres.webp"
      eyebrow={<HStack gap={2} vAlign="center"><img src="/images/logo-pepyte.svg" alt="Pepyte" className="psig-gate-logo" /><Text type="supporting">Mon nouveau process IA</Text></HStack>}
      title="Étude de cas protégée"
      description="Cette étude de cas est présentée uniquement lors d'un entretien en direct. Entrez le code pour y accéder."
      submitLabel="Accéder à l'étude de cas"
      errorMessage="Code incorrect. Contactez Thomas pour obtenir l'accès."
      showContact
      check={code => code === 'thomas2026'}
      onUnlock={() => { sessionStorage.setItem('pepyte_sig_access', 'true'); onUnlock(); }}
    />
  );
}

export default function CasePepyteSignature() {
  const [unlocked, setUnlocked] = useState(
    sessionStorage.getItem('pepyte_sig_access') === 'true'
  );
  if (!unlocked) return <CaseGate onUnlock={() => setUnlocked(true)} />;

  return (
    <CaseLayout title="Pepyte : Mon nouveau process IA" tocItems={TOC}>
      <CaseHeader
        tags={['Product Design','Prototypage','Logique métier','SaaS B2B']}
        logo="/images/logo-pepyte.svg"
        title="Mon nouveau process IA"
        meta="Product Designer · Pepyte · HR tech SaaS · Figma · Prototypes HTML"
        readingTime="~5 min"
        intro="Les headhunters de Pepyte passaient du temps sur les mauvaises offres, non par manque de méthode, mais parce que leur dashboard ne répondait pas à la bonne question. J'ai conçu un signal unique, calculé automatiquement, pour qu'ils sachent en un coup d'œil où agir."
        stats={[
          ["8–12", "offres actives pilotées en parallèle par recruteur"],
          ["0", "calcul mental, une décision sans effort"],
          ["0", "mise à jour manuelle, priorité recalculée en temps réel"],
          ["0", "offre urgente noyée dans le volume"],
        ]}
      />

      <div className="container">

        <div className="case-section no-border" id="contexte">
          <p className="sec-label sec-label-plain">Contexte</p>
          <div className="sec-body">
            <p>Pepyte est une plateforme SaaS B2B de recrutement dédiée aux headhunters, des recruteurs indépendants qui gèrent en parallèle plusieurs offres actives pour le compte de startups et scaleups. Chaque offre a son propre pipeline de candidats, à des stades d'avancement différents.</p>
            <p>Le dashboard est leur outil de pilotage quotidien. C'est là que commence chaque journée : quelle offre ouvrir en premier, où mettre l'énergie, quoi relancer. La feature que j'ai conçue touche directement à cette décision.</p>

            <div className="illustrations-grid-2">
              <IllustrationItem src="/images/pepyte-sig-avant.webp" caption="Avant : nombre de candidats + priorité symbolique"/>
              <IllustrationItem src="/images/pepyte-sig-apres.webp" caption="Après : priorité calculée automatiquement + % de signer"/>
            </div>
          </div>
        </div>

        <div className="case-section" id="probleme">
          <div className="sec-label"><span className="sec-label-num">01</span><span className="sec-label-step">Le problème</span></div>
          <div className="sec-body">
            <h2>Deux colonnes. Aucune réponse à la vraie question.</h2>
            <p>Le dashboard affichait pour chaque offre un <strong>nombre de candidats en process</strong> et une <strong>priorité saisie à la main</strong> par le recruteur, matérialisée par des flèches symboliques (↑↑ ━ ↓↓).</p>
            <p><strong>Le nombre de candidats était trompeur.</strong> Douze candidats en début de pipeline représentent moins d'urgence réelle que deux candidats en phase de proposition finale. Un chiffre élevé donnait une fausse impression de progression et orientait l'attention là où il n'y avait pas d'urgence.</p>
            <p><strong>La priorité manuelle n'était jamais maintenue à jour.</strong> Elle dépendait de variables qui changent en permanence : un candidat qui avance, un autre qui se désiste, une offre qui se réchauffe ou refroidit. En pratique, personne ne la remettait à jour.</p>
            <p><strong>Résultat :</strong> des recruteurs qui passaient du temps sur des offres "pleines" pendant qu'une offre avec deux candidats en proposition attendait un débrief urgent. La vraie question n'était pas <em>combien de candidats</em> : c'était <em>quelle chance de signer</em>.</p>

            <div className="illustrations-grid">
              <IllustrationItem src="/images/pepyte-sig-avant.webp" caption="L'état initial : nombre de candidats + flèches de priorité symboliques"/>
            </div>
          </div>
        </div>

        <div className="case-section" id="iterations">
          <div className="sec-label"><span className="sec-label-num">02</span><span className="sec-label-step">Les tentatives</span></div>
          <div className="sec-body">
            <h2>Idéation et itération</h2>
            <p>Chaque prototype HTML est généré avec <strong>Claude dans VS Code</strong>, testable directement dans un navigateur. L'avantage : manipulable et comparable en quelques secondes. Pivoter ne coûte rien.</p>

            <div className="psig-panel psig-method">
              <div className="psig-overline">Méthode de prototypage</div>
              <div className="psig-flow">

                <div>
                  <div className="psig-tool">
                    <div className="psig-tile psig-tile--ink">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.44 9.8 8.21 11.39.6.1.82-.26.82-.57v-2.23c-3.02.56-3.8-.73-4.04-1.41-.13-.35-.72-1.41-1.23-1.7-.42-.22-1.02-.78-.01-.79.94-.01 1.62.87 1.84 1.23 1.08 1.82 2.81 1.3 3.5.99.1-.78.42-1.3.76-1.6-2.67-.3-5.46-1.34-5.46-5.93 0-1.3.47-2.38 1.23-3.22-.12-.3-.54-1.53.12-3.18 0 0 1-.32 3.3 1.23.96-.27 1.98-.4 3-.4s2.04.13 3 .4c2.3-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.6-2.81 5.63-5.48 5.93.44.38.81 1.1.81 2.22v3.3c0 .32.22.69.83.57A12.02 12.02 0 0 0 24 12C24 5.37 18.63 0 12 0z"/></svg>
                    </div>
                    <span className="psig-tool-name">GitHub</span>
                  </div>
                  <p className="psig-tool-desc">Knowledge base : études, entretiens, contexte produit, DS, skills UX & writing</p>
                </div>

                <div className="psig-flow-arrow" aria-hidden="true" />

                <div>
                  <div className="psig-tool">
                    <img src="/images/icon-claude.svg" alt="Claude" className="psig-tile-img"/>
                    <div>
                      <div className="psig-tool-name">Claude</div>
                      <div className="psig-tool-sub">VS Code</div>
                    </div>
                  </div>
                  <p className="psig-tool-desc">Objectif exposé → itérations en conversation</p>
                </div>

                <div className="psig-flow-arrow" aria-hidden="true" />

                <div>
                  <div className="psig-tool">
                    <div className="psig-tile psig-tile--muted">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
                    </div>
                    <span className="psig-tool-name">HTML</span>
                  </div>
                  <p className="psig-tool-desc">Propositions testables dans le navigateur, chacune documentée</p>
                </div>

                <div className="psig-flow-arrow" aria-hidden="true" />

                <div>
                  <div className="psig-tool">
                    <img src="/images/icon-figma.svg" alt="Figma" className="psig-tile-img"/>
                    <span className="psig-tool-name">Figma</span>
                  </div>
                  <p className="psig-tool-desc">Direction validée → maquette avec notre Design System</p>
                </div>

                <div className="psig-flow-arrow" aria-hidden="true" />

                <div>
                  <div className="psig-tool">
                    <div className="psig-tile psig-tile--terminal">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>
                    </div>
                    <span className="psig-tool-name">/spec-dev</span>
                  </div>
                  <p className="psig-tool-desc">Spec technique générée automatiquement pour les devs</p>
                </div>

              </div>
              <div className="psig-context">
                <div className="psig-context-label">Ce que Claude sait du contexte :</div>
                <div className="psig-chips">
                  {['Études utilisateurs','Entretiens HH','Contexte produit','Business plan','Design System Pepyte','Skills UX','UX Writing'].map(tag => (
                    <span key={tag} className="psig-chip">{tag}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="illustrations-grid">
              <IllustrationItem src="/images/pepyte-claude-vscode.webp" caption="Claude dans VS Code, conversation + prototype HTML généré en direct"/>
            </div>

            <div className="psig-protos">
              <div>
                <p className="step-num"><strong>PROTOTYPE 1 · L'état initial</strong></p>
                <p className="step-title">Reconstituer l'existant pour rendre le problème visible</p>
                <p className="step-body">Avant de corriger, j'ai modélisé ce qui existait. Verdict : le nombre de candidats ne dit rien sur l'avancement réel. Les flèches sont ambiguës : ↑ signifie-t-il "important" ou "en hausse" ? Les deux colonnes coexistent sans se parler.</p>
              </div>
              <div>
                <p className="step-num"><strong>PROTOTYPE 2 · Barre pipeline</strong></p>
                <p className="step-title">Montrer la répartition des candidats par étape</p>
                <p className="step-body">Une barre segmentée par couleur pour visualiser où se trouvent les candidats dans le pipeline. Esthétiquement riche, mais difficile à lire d'un coup d'œil : il faut apprendre le code couleur, puis comparer 8 barres en parallèle. La barre dit "où sont les candidats", pas "où dois-je agir".</p>
              </div>
              <div>
                <p className="step-num"><strong>PROTOTYPE 3 · Chips d'actions</strong></p>
                <p className="step-title">Afficher directement ce qu'il y a à faire</p>
                <p className="step-body">Des tags actionnables sur chaque ligne : "3 à relancer", "2 entretiens à planifier", "1 proposition à débriefer". Bonne intention, mais une offre pouvait cumuler 4 ou 5 tags différents, sans ordre de priorité entre eux. La lecture verticale devenait impraticable.</p>
              </div>
            </div>

            <div className="illustrations-grid">
              <IllustrationItem src="/images/pepyte-sig-proto1.webp" caption="Prototype 1 : l'existant reconstitué"/>
              <IllustrationItem src="/images/pepyte-sig-proto2.webp" caption="Prototype 2 : barre pipeline"/>
              <IllustrationItem src="/images/pepyte-sig-proto3.webp" caption="Prototype 3 : chips d'actions"/>
            </div>
          </div>
        </div>

        <div className="case-section" id="pivot">
          <div className="sec-label"><span className="sec-label-num">03</span><span className="sec-label-step">L'insight décisif</span></div>
          <div className="sec-body">
            <h2>Deux questions dans une interface. Il fallait trancher.</h2>
            <p>C'est en construisant le prototype 3 que le vrai problème est apparu : on essayait de répondre simultanément à <em>où en sont les candidats ?</em> et à <em>quelle action mener ?</em> Ce sont deux questions légitimes, mais qui méritent deux outils différents.</p>
            <p>Un dashboard de pilotage a une seule responsabilité : dire où mettre l'énergie maintenant. Tout ce qui répond à une autre question distrait.</p>
            <p>De là est née l'idée du pourcentage. Plutôt que de montrer l'état du pipeline, montrer l'issue probable. Un seul chiffre, une seule lecture, et un tri automatique qui élimine la question "par où je commence ?".</p>

            <div className="psig-proto-final">
              <p className="step-num"><strong>PROTOTYPE 4 · La solution retenue</strong></p>
              <p className="step-title">Un label de priorité + un pourcentage de signer</p>
              <p className="step-body">Le recruteur n'a pas besoin de réfléchir. L'offre Haute est en haut du tableau — il agit. Le pourcentage lui permet d'arbitrer entre deux offres au même niveau de priorité. Deux informations seulement, mais les deux utiles.</p>
            </div>

            <div className="illustrations-grid-2">
              <IllustrationItem src="/images/pepyte-sig-proto4.webp" caption="Prototype 4 : direction validée"/>
              <IllustrationItem src="/images/pepyte-sig-final.webp" caption="Finalisation dans Figma"/>
            </div>
          </div>
        </div>

        <div className="case-section" id="logique">
          <div className="sec-label"><span className="sec-label-num">04</span><span className="sec-label-step">Comment ça marche</span></div>
          <div className="sec-body">
            <h2>Une formule ancrée dans la réalité du pipeline</h2>
            <p>Chaque étape du pipeline candidat se voit affecter une probabilité de signature, croissante avec l'avancement :</p>

            <div className="psig-table-wrap">
              <table className="psig-table">
                <thead>
                  <tr>
                    <th>Étape du pipeline</th>
                    <th>Probabilité de signature</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Pipe','5 %'],
                    ['Validé','10 %'],
                    ['Premier entretien','15 %'],
                    ['Deuxième entretien','20 %'],
                    ['Troisième entretien','40 %'],
                    ['Quatrième entretien','60 %'],
                    ['Proposition','75 %'],
                  ].map(([col, prob]) => (
                    <tr key={col}>
                      <td>{col}</td>
                      <td>{prob}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p>La probabilité d'une offre est la somme des probabilités de ses candidats actifs, plafonnée à 90 %. Les candidats écartés, refusés ou désistés sont exclus du calcul. Le résultat est arrondi à l'entier et détermine le niveau de priorité affiché :</p>

            <div className="psig-levels">
              {[
                { label:'Haute', range:'0 – 49 %', tone:'red' },
                { label:'Moyenne', range:'50 – 74 %', tone:'yellow' },
                { label:'Faible', range:'75 – 90 %', tone:'green' },
              ].map(({ label, range, tone }) => (
                <div key={label} className={`psig-level psig-level--${tone}`}>
                  <span className="psig-level-dot"/>
                  <span className="psig-level-label">{label}</span>
                  <span className="psig-level-range">{range}</span>
                </div>
              ))}
            </div>

            <p className="psig-note">Le tableau est trié par priorité décroissante par défaut — Haute en tête, Faible en bas. Aucune action manuelle requise.</p>

            <div className="psig-callout">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              <p>
                <strong>Calibré avec les headhunters.</strong> Ces probabilités ont été construites avec les recruteurs de Pepyte, à partir de leur expérience terrain.
              </p>
            </div>
          </div>
        </div>

        <div className="case-section" id="decisions">
          <div className="sec-label"><span className="sec-label-num">05</span><span className="sec-label-step">Les arbitrages</span></div>
          <div className="sec-body">
            <h2>Cinq décisions. Chacune justifiée.</h2>

            <div className="psig-decisions">

              <div className="psig-decision">
                <div className="psig-decision-num">01</div>
                <div>
                  <p className="step-title">Supprimer le nombre de candidats</p>
                  <p className="step-body">En vue de pilotage, c'est une métrique de volume, pas d'urgence. Le recruteur qui veut ce chiffre l'a en un clic sur l'offre. Ce qu'on perd : la vision instantanée du volume. Ce qu'on gagne : un dashboard qui dit quoi faire, pas combien.</p>
                </div>
              </div>

              <div className="psig-decision">
                <div className="psig-decision-num">02</div>
                <div>
                  <p className="step-title">Plafonner à 90 %, jamais 100 %</p>
                  <p className="step-body">Tant qu'un contrat n'est pas signé, il reste une part d'incertitude réelle. Afficher 100 % donnerait une fausse certitude et risquerait de démobiliser un recruteur sur une offre pas encore close. Décision mathématiquement non-pure, mais honnête sur le plan métier.</p>
                </div>
              </div>

              <div className="psig-decision">
                <div className="psig-decision-num">03</div>
                <div>
                  <p className="step-title">Priorité Haute = probabilité basse (contre-intuitif assumé)</p>
                  <p className="step-body">"Priorité" décrit une action à mener, pas un état. Une offre à 25 % a besoin du recruteur : sourcer, qualifier, relancer. Une offre à 85 % avance seule. Validé avec les recruteurs avant de figer le wording. Contre-intuitif au premier regard, naturel dès le premier jour.</p>
                </div>
              </div>

              <div className="psig-decision">
                <div className="psig-decision-num">04</div>
                <div>
                  <p className="step-title">Afficher le label ET le pourcentage</p>
                  <p className="step-body">Lecture en deux temps : le label ("Haute") → décision immédiate. Le pourcentage → arbitrage fin entre offres au même niveau. La densité visuelle augmente légèrement, mais elle est compensée par la hiérarchie badge coloré / chiffre discret en dessous.</p>
                </div>
              </div>

              <div className="psig-decision">
                <div className="psig-decision-num">05</div>
                <div>
                  <p className="step-title">Wording "X % de signer"</p>
                  <p className="step-body">"Signer" est le mot du quotidien des recruteurs — un placement, c'est une signature. Pas de jargon abstrait ("score de conversion", "indice de confiance"). Très ancré dans l'univers du recrutement, non transférable à d'autres métiers — et c'est voulu.</p>
                </div>
              </div>

            </div>

            <div className="illustrations-grid">
              <IllustrationItem src="/images/pepyte-sig-decisions.webp" caption="Arbitrages 02, 03 et 05 : plafond 90 %, logique inversée, wording métier"/>
            </div>
          </div>
        </div>

        <div className="case-section" id="resultats">
          <div className="sec-label"><span className="sec-label-num">06</span><span className="sec-label-step">Avant / Après</span></div>
          <div className="sec-body">
            <h2>Un dashboard qui répond au besoin utilisateur</h2>
            <p>Après mise en production, les retours sont clairs : les recruteurs ouvrent leur dashboard et savent immédiatement où aller. La question "par où je commence ?" a quasiment disparu des échanges d'équipe. Le tri automatique est naturellement adopté — l'ordre du tableau correspond à l'ordre des actions à mener.</p>

            <div className="illustrations-grid-2">
              <IllustrationItem src="/images/pepyte-sig-avant.webp" caption="Avant : nombre de candidats + priorité symbolique"/>
              <IllustrationItem src="/images/pepyte-sig-apres.webp" caption="Après : priorité calculée automatiquement + % de signer"/>
            </div>
          </div>
        </div>

        <div className="case-section" id="apprentissages">
          <p className="sec-label sec-label-plain">Ce que j'en retiens</p>
          <div className="sec-body">
            <h2>Deux leçons au-delà de la feature</h2>

            <div className="psig-lessons">

              <div className="psig-panel psig-lesson">
                <div className="psig-lesson-head">
                  <div className="psig-tile psig-tile--accent">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                  </div>
                  <p className="step-title">Un bon dashboard répond à une seule question</p>
                </div>
                <p className="step-body">Le prototype 3 me l'a montré : visibilité et aide à la décision ne sont pas la même chose. Montrer l'état d'un processus n'indique pas quoi faire. Dissocier ces deux intentions est souvent la décision de design la plus importante, et la moins visible.</p>
              </div>

              <div className="psig-panel psig-lesson">
                <div className="psig-lesson-head">
                  <div className="psig-tile psig-tile--orange">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                  </div>
                  <p className="step-title">Prototyper en HTML a changé mes cycles d'itération</p>
                </div>
                <p className="step-body">Travailler directement dans le navigateur, manipulable et comparable en quelques secondes, a réduit le temps entre une idée et un verdict. Pas de réunion de revue, pas d'export Figma : on ouvre, on regarde, on décide.</p>
                <div className="psig-stack">
                  <span className="psig-stack-label">Stack :</span>
                  <img src="/images/icon-claude.svg" alt="Claude" className="psig-stack-icon"/>
                  <span className="psig-stack-name">Claude</span>
                  <span className="psig-stack-sep" aria-hidden="true">·</span>
                  <svg className="psig-stack-icon psig-stack-github" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.44 9.8 8.21 11.39.6.1.82-.26.82-.57v-2.23c-3.02.56-3.8-.73-4.04-1.41-.13-.35-.72-1.41-1.23-1.7-.42-.22-1.02-.78-.01-.79.94-.01 1.62.87 1.84 1.23 1.08 1.82 2.81 1.3 3.5.99.1-.78.42-1.3.76-1.6-2.67-.3-5.46-1.34-5.46-5.93 0-1.3.47-2.38 1.23-3.22-.12-.3-.54-1.53.12-3.18 0 0 1-.32 3.3 1.23.96-.27 1.98-.4 3-.4s2.04.13 3 .4c2.3-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.6-2.81 5.63-5.48 5.93.44.38.81 1.1.81 2.22v3.3c0 .32.22.69.83.57A12.02 12.02 0 0 0 24 12C24 5.37 18.63 0 12 0z"/></svg>
                  <span className="psig-stack-name">GitHub</span>
                  <span className="psig-stack-sep" aria-hidden="true">·</span>
                  <img src="/images/icon-figma.svg" alt="Figma" className="psig-stack-icon"/>
                  <span className="psig-stack-name">Figma</span>
                </div>
              </div>

              <div className="psig-panel psig-lesson">
                <div className="psig-lesson-head">
                  <div className="psig-tile psig-tile--terminal">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>
                  </div>
                  <p className="step-title">Créer ses propres commandes IA change le métier</p>
                </div>
                <p className="step-body">J'ai créé <code className="psig-code">/spec-dev</code>, une commande Claude Code personnalisée. En une instruction, elle génère le fichier de spec technique pour les développeurs, à partir du contexte métier et des décisions design prises en amont. Zéro friction entre la décision design et la transmission au dev.</p>
              </div>

            </div>
          </div>
        </div>

      </div>

      <CaseCta/>
      <OtherProjects projects={[
        { href:'/case/pepyte', thumb:'/images/thumb-pepyte.webp', logo:'/images/logo-pepyte.svg', role:'Product Designer', roleClass:'role-pepyte', duration:'26 mois', name:'Pepyte — Matching', desc:"Un matching candidats conçu avec 15 recruteurs : 12 critères clairs et un score qu’ils comprennent.", tags:['UX Research','Prototypage','Matching'] },
        { href:'/case/weborama', thumb:'/images/thumb-weborama.webp', logo:'/images/logo-weborama.svg', role:'Design System Manager', roleClass:'role-weborama', duration:'17 mois', name:'Weborama', desc:"4 applications SaaS, un seul design system : 80 % de composants en moins et des prototypes IA conformes.", tags:['Design System','Figma Make','AI Ready'] },
      ]}/>
    </CaseLayout>
  );
}

import { useState } from 'react';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/Layout';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { formatScore } from './format';

// Classement du jeu 2048, en deux vues :
// - Joueurs : les 10 meilleurs, puis la ligne du visiteur s'il est plus loin ;
// - Entreprises : le meilleur score de chaque entreprise et son nombre de joueurs.
// data : réponse de GET /api/game ; null = base injoignable ; undefined = chargement.

const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;

function Row({ rank, children, middle, middleLabel, score, you }) {
  return (
    <li className={`g2048-row${you ? ' is-you' : ''}${rank <= 3 ? ' is-podium' : ''}`}>
      <span className="g2048-rank">{rank}</span>
      <span className="g2048-name">{children}</span>
      <span className="g2048-tilemax" title={middleLabel}>{middle || '–'}</span>
      <b className="g2048-points">{formatScore(score)}</b>
    </li>
  );
}

// Prénom et entreprise sont facultatifs : sans prénom, la ligne affiche « Anonyme »
function PlayerName({ name, company, you, owner }) {
  return (
    <>
      <span className={name ? undefined : 'is-anonymous'}>{name || 'Anonyme'}</span>
      {company && <span className="g2048-company"> · {company}</span>}
      {owner && <em> (l’auteur)</em>}
      {you && !owner && <em> (vous)</em>}
    </>
  );
}

function Table({ head, rows, you, youInTop, renderRow }) {
  return (
    <ol className="g2048-rows">
      <li className="g2048-row g2048-row-head" aria-hidden="true">
        {head.map(h => <span key={h}>{h}</span>)}
      </li>
      {rows.map((e, i) => renderRow(e, i + 1))}
      {you && !youInTop && (
        <>
          <li className="g2048-gap" aria-hidden="true">…</li>
          {renderRow(you, you.rank, true)}
        </>
      )}
    </ol>
  );
}

export default function Leaderboard2048({ data }) {
  const [view, setView] = useState('players');
  const players = { top: data?.top || [], total: data?.total || 0, you: data?.you };
  const companies = { top: data?.companies?.top || [], total: data?.companies?.total || 0, you: data?.companies?.you };
  const current = view === 'players' ? players : companies;

  const subtitle = view === 'players'
    ? `Meilleur score de chaque joueur${players.total ? ` · ${plural(players.total, 'joueur')}` : ''}`
    : `Meilleur score de chaque entreprise${companies.total ? ` · ${plural(companies.total, 'entreprise')}` : ''}`;

  return (
    <section className="g2048-board-list" aria-labelledby="g2048-classement" data-ds="Leaderboard2048">
      <VStack gap={1}>
        <Heading level={2} type="display-3"><span id="g2048-classement">Classement</span></Heading>
        <Text color="secondary">{subtitle}</Text>
      </VStack>

      {data && (
        <SegmentedControl label="Classement à afficher" value={view} onChange={setView} size="sm">
          <SegmentedControlItem value="players" label="Joueurs" />
          <SegmentedControlItem value="companies" label="Entreprises" />
        </SegmentedControl>
      )}

      {data === undefined && <Text color="secondary">Chargement du classement…</Text>}
      {data === null && <Text color="secondary">Classement indisponible pour le moment. La partie reste jouable.</Text>}
      {data && !current.top.length && (
        <Text color="secondary">
          {view === 'players'
            ? 'Aucun score pour l’instant. Le premier prend la tête.'
            : 'Aucune entreprise pour l’instant. Indiquez la vôtre en fin de partie.'}
        </Text>
      )}

      {current.top.length > 0 && view === 'players' && (
        <Table
          head={['#', 'Joueur', 'Tuile', 'Score']}
          rows={players.top}
          you={players.you}
          youInTop={players.top.some(e => e.you)}
          renderRow={(e, rank, you) => (
            <Row key={you ? 'you' : rank} rank={rank} score={e.score} you={you || e.you} middle={e.tile} middleLabel="Plus grande tuile">
              <PlayerName {...e} you={you || e.you} />
            </Row>
          )}
        />
      )}

      {current.top.length > 0 && view === 'companies' && (
        <Table
          head={['#', 'Entreprise', 'Joueurs', 'Score']}
          rows={companies.top}
          you={companies.you}
          youInTop={companies.top.some(e => e.you)}
          renderRow={(e, rank, you) => (
            <Row key={you ? 'you' : rank} rank={rank} score={e.score} you={you || e.you} middle={e.players} middleLabel="Nombre de joueurs">
              <span>{e.name}</span>
              {(you || e.you) && <em> (la vôtre)</em>}
            </Row>
          )}
        />
      )}
    </section>
  );
}

import { Board } from "./models/Board";
import { Pawn } from "./models/Pawn";
import { Piece } from "./models/Piece";
import { Position } from "./models/Position";
import { PieceType, TeamType } from "./Types";

export type ChessMove = {
  piece: Piece;
  destination: Position;
};

const CHECKMATE_SCORE = 10000;
const PIECE_VALUES: Record<PieceType, number> = {
  [PieceType.PAWN]: 100,
  [PieceType.KNIGHT]: 320,
  [PieceType.BISHOP]: 330,
  [PieceType.ROOK]: 500,
  [PieceType.QUEEN]: 900,
  [PieceType.KING]: 0,
};

function isEnPassantMove(board: Board, piece: Piece, destination: Position): boolean {
  if (!piece.isPawn) return false;

  const pawnDirection = piece.team === TeamType.OUR ? 1 : -1;
  const capturedPosition = new Position(
    destination.x,
    destination.y - pawnDirection,
  );

  return (
    destination.x !== piece.position.x &&
    !board.pieces.some((p) => p.samePosition(destination)) &&
    board.pieces.some(
      (p) =>
        p.isPawn &&
        p.samePosition(capturedPosition) &&
        (p as Pawn).enPassant,
    )
  );
}

export function getAvailableMoves(board: Board): ChessMove[] {
  const moves: ChessMove[] = [];

  for (const piece of board.pieces) {
    if (piece.team !== board.currentTeam) continue;

    for (const destination of piece.possibleMoves ?? []) {
      moves.push({ piece: piece.clone(), destination: destination.clone() });
    }
  }

  return moves;
}

export function applyChessMove(board: Board, move: ChessMove): Board {
  const nextBoard = board.clone();
  nextBoard.totalTurns += 1;

  const playedPiece = nextBoard.pieces.find((piece) =>
    piece.samePosition(move.piece.position),
  );

  if (!playedPiece) return nextBoard;

  // Pass a copy: Board.playMove updates the real piece's position mid-loop,
  // and comparing against that same object would keep the captured piece.
  nextBoard.playMove(
    isEnPassantMove(nextBoard, playedPiece, move.destination),
    true,
    playedPiece.clone(),
    move.destination,
  );

  if (playedPiece.isPawn) {
    const promotionRow = playedPiece.team === TeamType.OUR ? 7 : 0;

    if (move.destination.y === promotionRow) {
      nextBoard.pieces = nextBoard.pieces.map((piece) =>
        piece.samePosition(move.destination)
          ? new Piece(
              move.destination.clone(),
              PieceType.QUEEN,
              piece.team,
              true,
            )
          : piece,
      );
    }
  }

  nextBoard.calculateAllMoves();
  return nextBoard;
}

function scoreBoard(board: Board): number {
  if (board.winningTeam !== undefined) {
    return board.winningTeam === TeamType.OUR
      ? CHECKMATE_SCORE
      : -CHECKMATE_SCORE;
  }

  let score = 0;

  for (const piece of board.pieces) {
    const sign = piece.team === TeamType.OUR ? 1 : -1;
    let positionalScore = 0;
    const centerDistance =
      Math.abs(3.5 - piece.position.x) + Math.abs(3.5 - piece.position.y);

    if (piece.isPawn) {
      positionalScore =
        piece.team === TeamType.OUR
          ? piece.position.y * 2
          : (7 - piece.position.y) * 2;
    } else if (piece.isKnight || piece.isBishop) {
      positionalScore = Math.round((7 - centerDistance) * 2);
    } else if (piece.isKing) {
      positionalScore = piece.team === TeamType.OUR
        ? 7 - piece.position.y
        : piece.position.y;
    }

    score += sign * (PIECE_VALUES[piece.type] + positionalScore);
  }

  return score;
}

function moveOrderScore(board: Board, move: ChessMove): number {
  const captured = board.pieces.find((piece) =>
    piece.samePosition(move.destination),
  );
  if (!captured) return 0;
  return PIECE_VALUES[captured.type] - PIECE_VALUES[move.piece.type] / 10;
}

function minimax(
  board: Board,
  depth: number,
  alpha: number,
  beta: number,
): number {
  if (depth === 0 || board.winningTeam !== undefined) {
    return scoreBoard(board);
  }

  const moves = getAvailableMoves(board).sort(
    (a, b) => moveOrderScore(board, b) - moveOrderScore(board, a),
  );

  if (moves.length === 0) return scoreBoard(board);

  if (board.currentTeam === TeamType.OUR) {
    let maxScore = -Infinity;

    for (const move of moves) {
      const score = minimax(
        applyChessMove(board, move),
        depth - 1,
        alpha,
        beta,
      );
      maxScore = Math.max(maxScore, score);
      alpha = Math.max(alpha, score);
      if (beta <= alpha) break;
    }

    return maxScore;
  }

  let minScore = Infinity;

  for (const move of moves) {
    const score = minimax(
      applyChessMove(board, move),
      depth - 1,
      alpha,
      beta,
    );
    minScore = Math.min(minScore, score);
    beta = Math.min(beta, score);
    if (beta <= alpha) break;
  }

  return minScore;
}

export function findBestMove(board: Board, depth = 3): ChessMove | undefined {
  const moves = getAvailableMoves(board).sort(
    (a, b) => moveOrderScore(board, b) - moveOrderScore(board, a),
  );

  let bestMove: ChessMove | undefined;
  let bestScore = Infinity;

  for (const move of moves) {
    const score = minimax(applyChessMove(board, move), depth - 1, -Infinity, Infinity);
    if (score < bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}

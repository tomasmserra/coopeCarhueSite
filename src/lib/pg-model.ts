import { query } from './db';
import crypto from 'node:crypto';

export interface PostgresModelOptions {
  tableName: string;
  jsonColumns?: string[];
}

function normalizeRow<T>(row: any): T {
  if (!row) return row;
  const copy = { ...row };
  if (copy.id !== undefined && copy._id === undefined) {
    copy._id = copy.id;
  }
  return copy as T;
}

function serializeVal(key: string, value: any, jsonColumns: Set<string>): any {
  if (value === undefined) return null;
  if (value === null) return null;
  if (value instanceof Date) return value;
  if (jsonColumns.has(key) || (typeof value === 'object' && !Buffer.isBuffer(value))) {
    return JSON.stringify(value);
  }
  return value;
}

function buildWhereClause(
  filter: Record<string, any>,
  startParamIndex = 1
): { whereClause: string; params: any[] } {
  const conditions: string[] = [];
  const params: any[] = [];
  let paramIdx = startParamIndex;

  for (const [key, value] of Object.entries(filter)) {
    if (value === undefined) continue;

    if (key === '$or' && Array.isArray(value)) {
      const orClauses: string[] = [];
      for (const item of value) {
        const sub = buildWhereClause(item, paramIdx);
        if (sub.whereClause) {
          orClauses.push(`(${sub.whereClause})`);
          params.push(...sub.params);
          paramIdx += sub.params.length;
        }
      }
      if (orClauses.length > 0) {
        conditions.push(`(${orClauses.join(' OR ')})`);
      }
      continue;
    }

    const col = key === '_id' ? 'id' : key;
    if (value === null) {
      conditions.push(`"${col}" IS NULL`);
    } else {
      conditions.push(`"${col}" = $${paramIdx}`);
      params.push(value);
      paramIdx++;
    }
  }

  return {
    whereClause: conditions.join(' AND '),
    params,
  };
}

export class PostgresQuery<T> implements PromiseLike<T[]> {
  private tableName: string;
  private filter: Record<string, any>;
  private sortFields: Array<{ col: string; dir: 'ASC' | 'DESC' }> = [];
  private limitCount?: number;

  constructor(tableName: string, filter: Record<string, any> = {}) {
    this.tableName = tableName;
    this.filter = filter;
  }

  sort(sortObj: Record<string, 1 | -1 | 'asc' | 'desc'>): this {
    for (const [key, dir] of Object.entries(sortObj)) {
      const col = key === '_id' ? 'id' : key;
      const direction = dir === 1 || dir === 'asc' ? 'ASC' : 'DESC';
      this.sortFields.push({ col, dir: direction });
    }
    return this;
  }

  limit(count: number): this {
    this.limitCount = count;
    return this;
  }

  lean(): this {
    return this;
  }

  async execute(): Promise<T[]> {
    const { whereClause, params } = buildWhereClause(this.filter);
    let sql = `SELECT * FROM "${this.tableName}"`;
    if (whereClause) {
      sql += ` WHERE ${whereClause}`;
    }
    if (this.sortFields.length > 0) {
      const order = this.sortFields.map((s) => `"${s.col}" ${s.dir}`).join(', ');
      sql += ` ORDER BY ${order}`;
    }
    if (this.limitCount !== undefined && this.limitCount > 0) {
      sql += ` LIMIT ${parseInt(String(this.limitCount), 10)}`;
    }

    const res = await query(sql, params);
    return res.rows.map((row) => normalizeRow<T>(row));
  }

  then<TResult1 = T[], TResult2 = never>(
    onfulfilled?: ((value: T[]) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }

  catch<TResult = never>(
    onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | null
  ): Promise<T[] | TResult> {
    return this.execute().catch(onrejected);
  }
}

export class PostgresQuerySingle<T> implements PromiseLike<T | null> {
  private query: PostgresQuery<T>;

  constructor(tableName: string, filter: Record<string, any>) {
    this.query = new PostgresQuery<T>(tableName, filter).limit(1);
  }

  lean(): this {
    return this;
  }

  async execute(): Promise<T | null> {
    const rows = await this.query.execute();
    return rows.length > 0 ? rows[0] : null;
  }

  then<TResult1 = T | null, TResult2 = never>(
    onfulfilled?: ((value: T | null) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }

  catch<TResult = never>(
    onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | null
  ): Promise<T | null | TResult> {
    return this.execute().catch(onrejected);
  }
}

export class PostgresModel<T extends { id?: string; _id?: string }> {
  public tableName: string;
  private jsonColumns: Set<string>;

  constructor(options: PostgresModelOptions) {
    this.tableName = options.tableName;
    this.jsonColumns = new Set(options.jsonColumns || []);
  }

  find(filter: Record<string, any> = {}): PostgresQuery<T> {
    return new PostgresQuery<T>(this.tableName, filter);
  }

  findOne(filter: Record<string, any>): PostgresQuerySingle<T> {
    return new PostgresQuerySingle<T>(this.tableName, filter);
  }

  findById(id: string): PostgresQuerySingle<T> {
    return this.findOne({ id });
  }

  async create(data: Partial<T>): Promise<T> {
    const raw = { ...data };
    const id = raw.id || raw._id || crypto.randomUUID();
    const now = new Date();
    const payload: Record<string, any> = {
      ...raw,
      id,
      createdAt: (raw as any).createdAt || now,
      updatedAt: (raw as any).updatedAt || now,
    };
    delete payload._id;

    const keys = Object.keys(payload);
    if (keys.some((key) => !/^[A-Za-z_][A-Za-z0-9_]*$/.test(key))) throw new Error('Nombre de campo inválido');
    const cols = keys.map((k) => `"${k}"`).join(', ');
    const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
    const values = keys.map((k) => serializeVal(k, payload[k], this.jsonColumns));

    const sql = `INSERT INTO "${this.tableName}" (${cols}) VALUES (${placeholders}) RETURNING *`;
    const res = await query(sql, values);
    return normalizeRow<T>(res.rows[0]);
  }

  async findByIdAndUpdate(
    id: string,
    update: Partial<T>,
    _options: { new?: boolean; runValidators?: boolean } = { new: true }
  ): Promise<T | null> {
    const payload: Record<string, any> = { ...update, updatedAt: new Date() };
    delete payload.id;
    delete payload._id;

    const keys = Object.keys(payload);
    if (keys.some((key) => !/^[A-Za-z_][A-Za-z0-9_]*$/.test(key))) throw new Error('Nombre de campo inválido');
    if (keys.length === 0) {
      return this.findById(id).execute();
    }

    const setClauses = keys.map((k, i) => `"${k}" = $${i + 1}`).join(', ');
    const values = keys.map((k) => serializeVal(k, payload[k], this.jsonColumns));
    values.push(id);
    const idParamIndex = values.length;

    const sql = `UPDATE "${this.tableName}" SET ${setClauses} WHERE "id" = $${idParamIndex} RETURNING *`;
    const res = await query(sql, values);
    return res.rows.length > 0 ? normalizeRow<T>(res.rows[0]) : null;
  }

  async findByIdAndDelete(id: string): Promise<T | null> {
    const sql = `DELETE FROM "${this.tableName}" WHERE "id" = $1 RETURNING *`;
    const res = await query(sql, [id]);
    return res.rows.length > 0 ? normalizeRow<T>(res.rows[0]) : null;
  }

  async countDocuments(filter: Record<string, any> = {}): Promise<number> {
    const { whereClause, params } = buildWhereClause(filter);
    let sql = `SELECT COUNT(*)::int AS count FROM "${this.tableName}"`;
    if (whereClause) {
      sql += ` WHERE ${whereClause}`;
    }
    const res = await query(sql, params);
    return res.rows[0]?.count ?? 0;
  }

  async insertMany(items: Array<Partial<T>>): Promise<T[]> {
    const results: T[] = [];
    for (const item of items) {
      const created = await this.create(item);
      results.push(created);
    }
    return results;
  }
}

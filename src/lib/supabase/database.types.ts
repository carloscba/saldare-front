// Tipos de la base de datos de Saldare (esquema `public`).
//
// ARCHIVO ESCRITO A MANO, equivalente al esquema dueño del repositorio
// `saldare-supabase` (fuente de verdad única; proyecto remoto `saldare`, ref
// `yoioewhruvtomnsabbuu`). Regenerar contra el remoto con `npm run db:types`
// (requiere `SUPABASE_ACCESS_TOKEN` exportado); la estructura debe seguir
// siendo compatible con lo generado por el CLI.

export type Database = {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string;
          created_at: string;
          name: string;
        };
        Insert: {
          id?: string;
          created_at?: string;
          name: string;
        };
        Update: {
          id?: string;
          created_at?: string;
          name?: string;
        };
        Relationships: [];
      };
      organization_members: {
        Row: {
          id: string;
          created_at: string;
          organization_id: string;
          user_id: string;
        };
        Insert: {
          id?: string;
          created_at?: string;
          organization_id: string;
          user_id?: string;
        };
        Update: {
          id?: string;
          created_at?: string;
          organization_id?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      companies: {
        Row: {
          id: string;
          created_at: string;
          name: string;
          phone: string | null;
          address: string | null;
          email: string | null;
          organization_id: string;
        };
        Insert: {
          id?: string;
          created_at?: string;
          name: string;
          phone?: string | null;
          address?: string | null;
          email?: string | null;
          organization_id: string;
        };
        Update: {
          id?: string;
          created_at?: string;
          name?: string;
          phone?: string | null;
          address?: string | null;
          email?: string | null;
          organization_id?: string;
        };
        Relationships: [];
      };
      documents: {
        Row: {
          id: string;
          created_at: string;
          name: string;
          path: string;
          status: string;
          step: string | null;
          company_id: string;
          pages: number;
          markdown: string | null;
        };
        Insert: {
          id?: string;
          created_at?: string;
          name: string;
          path: string;
          status?: string;
          step?: string | null;
          company_id: string;
          pages?: number;
          markdown?: string | null;
        };
        Update: {
          id?: string;
          created_at?: string;
          name?: string;
          path?: string;
          status?: string;
          step?: string | null;
          company_id?: string;
          pages?: number;
          markdown?: string | null;
        };
        Relationships: [];
      };
      movements: {
        Row: {
          id: string;
          created_at: string;
          document_id: string;
          company_id: string;
          account: string | null;
          date: string;
          description: string;
          reference: string | null;
          debit: number;
          credit: number;
          balance: number;
          category: string | null;
        };
        Insert: {
          id?: string;
          created_at?: string;
          document_id: string;
          company_id: string;
          account?: string | null;
          date: string;
          description: string;
          reference?: string | null;
          debit: number;
          credit: number;
          balance: number;
          category?: string | null;
        };
        Update: {
          id?: string;
          created_at?: string;
          document_id?: string;
          company_id?: string;
          account?: string | null;
          date?: string;
          description?: string;
          reference?: string | null;
          debit?: number;
          credit?: number;
          balance?: number;
          category?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_organization_member: {
        Args: { org_id: string };
        Returns: boolean;
      };
      is_company_member: {
        Args: { company_id: string };
        Returns: boolean;
      };
      is_storage_object_in_user_company: {
        Args: { object_name: string };
        Returns: boolean;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

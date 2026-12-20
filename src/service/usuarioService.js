import { supabase, supabaseAnonKey, supabaseUrl } from "../lib/supabase";
import { createClient } from '@supabase/supabase-js';
export const usuarioService = {
  async obterPerfilAtual(authUserId) {
    try {
      // Tenta buscar primeiro na sua tabela 'usuarios'
      const { data, error } = await supabase
        .from('usuarios')
        .select('id, nome, email, role')
        .eq('id', authUserId)
        .single();

      if (!error && data) {
        return data; 
      }
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        return {
          id: session.user.id,
          email: session.user.email,
          nome: session.user.user_metadata?.nome ,
          role: session.user.user_metadata?.role
        };
      }

      return null;
    } catch (error) {
      console.error("Erro ao obter perfil:", error);
      return null;
    }
  },
  // Listar todos os usuários
  async listarUsuarios() {
    const { data, error } = await supabase
      .from('usuarios')
      .select('id, nome, email, role, created_at')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

 
async  criarUsuario(novoUsuario) {
  try {
    // Troque 'cadastrar-usuario' pelo nome exato que você deu para a função no painel
    const { data, error } = await supabase.functions.invoke('quick-responder', {
      body: {
        email: novoUsuario.email,
        senha: novoUsuario.senha,
        nome: novoUsuario.nome,
        role: novoUsuario.role // 'USER' ou 'ADMIN'
      }
    });

    if (error) throw error;

    return {
      success: true,
      usuario: data.usuario
    };

  } catch (error) {
    console.error("Erro ao chamar a Edge Function:", error);
    throw error;
  }
},

  // Login para usuários já existentes
  async login(email, senha) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: senha,
      });

      if (error) {
        // status 0 = a requisição nem chegou ao servidor (sem internet / Supabase fora do ar)
        if (error.status === 0 || error.name === 'AuthRetryableFetchError') {
          return { success: false, message: 'Sem conexão com o servidor. Verifique sua internet e tente novamente.' };
        }
        return { success: false, message: 'E-mail ou senha inválidos.' };
      }

      return {
        success: true,
        data: {
          usuario: data.user,
          token: data.session.access_token,
          session: data.session
        }
      };

    } catch (error) {
      return { success: false, message: 'Erro interno ao tentar fazer login.' };
    }
  },

  // Buscar usuário por ID (Corrigido de this.supabase para supabase)
  async buscarPorId(id) {
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) {
      if (error.code === 'PGRST116') return null; // Não encontrado
      throw new Error(`Erro ao buscar usuário: ${error.message}`);
    }
    
    return data;
  },

  // Buscar usuário por E-mail (Adicionado porque o método 'atualizar' precisa dele)
  async buscarPorEmail(email) {
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('email', email)
      .maybeSingle(); // Não quebra se não achar nenhum
    
    if (error) throw error;
    return data;
  },

  // Deletar usuário (Corrigido para usar supabase)
  async deletar(id) {
    const usuarioExistente = await this.buscarPorId(id);
    if (!usuarioExistente) {
      throw new Error('Usuário não encontrado');
    }

    const { data, error } = await supabase
      .from('usuarios')
      .delete()
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Erro ao deletar usuário:', error);
      throw new Error('Erro interno do servidor');
    }

    return data;
  },

  // Atualizar usuário (Corrigido para usar supabase)
  async atualizar(id, dadosAtualizacao) {
    const usuarioExistente = await this.buscarPorId(id);
    if (!usuarioExistente) {
      throw new Error('Usuário não encontrado');
    }

    if (dadosAtualizacao.email && dadosAtualizacao.email !== usuarioExistente.email) {
      const emailJaExiste = await this.buscarPorEmail(dadosAtualizacao.email);
      if (emailJaExiste) {
        throw new Error('E-mail já cadastrado');
      }
    }

    const { data, error } = await supabase
      .from('usuarios')
      .update({
        ...dadosAtualizacao,
        updated_at: new Date()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Erro ao atualizar usuário:', error);
      throw new Error('Erro interno do servidor');
    }

    return data;
  }
};
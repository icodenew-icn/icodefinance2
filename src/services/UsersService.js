import supabaseServer from '@/lib/supabaseServer';

class UsersService {
  async getUserById(userId) {
    try {
      const supabase = supabaseServer();
      
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      throw new Error(err.message || 'Erro ao buscar usuário');
    }
  }

  async createUser(userData) {
    try {
      const supabase = supabaseServer();
      
      const { data, error } = await supabase
        .from('users')
        .insert([userData])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      throw new Error(err.message || 'Erro ao criar usuário');
    }
  }

  async updateUser(userId, updates) {
    try {
      const supabase = supabaseServer();
      
      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      throw new Error(err.message || 'Erro ao atualizar usuário');
    }
  }
}

export default new UsersService();
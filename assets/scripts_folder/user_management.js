function userManagement() {
    return {
        users: [],
        loading: false,
        showAddModal: false,
        submitting: false,
        canManage: false,
        form: {
            username: '',
            firstName: '',
            lastName: '',
            email: '',
            password: '',
            adminRole: 'admin',
        },

        init() {
            const userTableBody = document.getElementById('userTableBody');
            if (userTableBody && userTableBody.dataset && userTableBody.dataset.role === 'superAdmin') {
                this.canManage = true;
            }
            this.loadUsers();
        },

        openAddModal() {
            this.showAddModal = true;
        },

        closeAddModal() {
            this.showAddModal = false;
            this.resetForm();
        },

        resetForm() {
            this.form = {
                username: '',
                firstName: '',
                lastName: '',
                email: '',
                password: '',
                adminRole: 'admin',
            };
        },

        async loadUsers() {
            this.loading = true;
            try {
                const response = await fetch('api_folder/users.php');
                const data = await response.json();

                if (data.success) {
                    this.users = data.data || [];
                } else {
                    this.users = [];
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: data.message || 'Failed to load users',
                    });
                }
            } catch (error) {
                console.error('Error:', error);
                this.users = [];
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Error loading users. Please try again.',
                });
            } finally {
                this.loading = false;
            }
        },

        async submitAddUser() {
            this.submitting = true;
            try {
                const response = await fetch('api_folder/users.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        action: 'add',
                        username: this.form.username.trim(),
                        first_name: this.form.firstName.trim(),
                        last_name: this.form.lastName.trim(),
                        email: this.form.email.trim(),
                        password: this.form.password,
                        admin_role: this.form.adminRole,
                    }),
                });

                const data = await response.json();

                if (data.success) {
                    await Swal.fire({
                        icon: 'success',
                        title: 'Success!',
                        text: 'User added successfully',
                        timer: 1500,
                        showConfirmButton: false,
                    });
                    this.closeAddModal();
                    this.loadUsers();
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: data.message || 'Failed to add user',
                    });
                }
            } catch (error) {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'An error occurred. Please try again later.',
                });
            } finally {
                this.submitting = false;
            }
        },

        async suspendUser(user) {
            const currentStatus = user.admin_status;
            const action = currentStatus === 'active' ? 'suspend' : 'activate';
            const actionText = currentStatus === 'active' ? 'suspend' : 'activate';

            const result = await Swal.fire({
                title: 'Are you sure?',
                text: `Do you want to ${actionText} this user?`,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: currentStatus === 'active' ? '#d97706' : '#10b981',
                cancelButtonColor: '#6b7280',
                confirmButtonText: `Yes, ${actionText} it!`,
                cancelButtonText: 'Cancel',
            });

            if (!result.isConfirmed) return;

            try {
                const response = await fetch('api_folder/users.php', {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        action,
                        user_id: user.user_id,
                    }),
                });

                const data = await response.json();

                if (data.success) {
                    await Swal.fire({
                        icon: 'success',
                        title: 'Success!',
                        text: data.message,
                        timer: 1500,
                        showConfirmButton: false,
                    });
                    this.loadUsers();
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: data.message || 'Failed to update user status',
                    });
                }
            } catch (error) {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'An error occurred. Please try again later.',
                });
            }
        },

        async deleteUser(user) {
            const result = await Swal.fire({
                title: 'Are you sure?',
                text: "You won't be able to revert this! This will permanently delete the user.",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#dc2626',
                cancelButtonColor: '#6b7280',
                confirmButtonText: 'Yes, delete it!',
                cancelButtonText: 'Cancel',
            });

            if (!result.isConfirmed) return;

            try {
                const response = await fetch('api_folder/users.php', {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        action: 'delete',
                        user_id: user.user_id,
                    }),
                });

                const data = await response.json();

                if (data.success) {
                    await Swal.fire({
                        icon: 'success',
                        title: 'Deleted!',
                        text: data.message,
                        timer: 1500,
                        showConfirmButton: false,
                    });
                    this.loadUsers();
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: data.message || 'Failed to delete user',
                    });
                }
            } catch (error) {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'An error occurred. Please try again later.',
                });
            }
        },

        formatDate(dateStr) {
            const d = new Date(dateStr);
            return d.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            });
        },

        roleBadge(user) {
            return user.admin_role === 'superAdmin'
                ? '<span class="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-semibold">Super Admin</span>'
                : '<span class="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">Admin</span>';
        },

        statusBadge(user) {
            return user.admin_status === 'active'
                ? '<span class="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">Active</span>'
                : '<span class="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">Inactive</span>';
        },

        suspendText(user) {
            return user.admin_status === 'active' ? 'Suspend' : 'Activate';
        },

        suspendColor(user) {
            return user.admin_status === 'active'
                ? 'text-yellow-600 hover:text-yellow-800'
                : 'text-green-600 hover:text-green-800';
        },

        suspendIcon(user) {
            return user.admin_status === 'active'
                ? '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>'
                : '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>';
        },
    };
}
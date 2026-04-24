import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { first, finalize } from 'rxjs/operators';

import { AccountService, AlertService } from '@app/_services';
import { MustMatch } from '@app/_helpers';

@Component({ templateUrl: 'add-edit.component.html', standalone: false })
export class AddEditComponent implements OnInit, OnDestroy {
    form!: FormGroup;
    id?: string;
    title!: string;
    isAddMode!: boolean;
    loading = false;
    submitting = false;
    submitted = false;
    loadTimeoutId: any;

    constructor(
        private formBuilder: FormBuilder,
        private route: ActivatedRoute,
        private router: Router,
        private accountService: AccountService,
        private alertService: AlertService,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit() {
        this.id = this.route.snapshot.params['id'];
        this.isAddMode = !this.id;

        const passwordValidators = [Validators.minLength(6)];
        if (this.isAddMode) passwordValidators.push(Validators.required);

        this.form = this.formBuilder.group({
            title: ['', Validators.required],
            firstName: ['', Validators.required],
            lastName: ['', Validators.required],
            email: ['', [Validators.required, Validators.email]],
            role: ['', Validators.required],
            password: ['', passwordValidators],
            confirmPassword: ['']
        }, { validators: MustMatch('password', 'confirmPassword') });

        this.title = this.isAddMode ? 'Create Account' : 'Edit Account';

        if (!this.isAddMode) {
            this.loading = true;
            this.cdr.detectChanges();

            this.loadTimeoutId = window.setTimeout(() => {
                if (this.loading) {
                    this.loading = false;
                    this.alertService.error('Request timed out');
                    this.cdr.detectChanges();
                }
            }, 10000);

            this.accountService.getById(this.id!)
                .pipe(
                    first(),
                    finalize(() => {
                        this.loading = false;
                        if (this.loadTimeoutId) {
                            window.clearTimeout(this.loadTimeoutId);
                            this.loadTimeoutId = undefined;
                        }
                        this.cdr.detectChanges();
                    })
                )
                .subscribe({
                    next: x => { this.form.patchValue(x); this.cdr.detectChanges(); },
                    error: error => { this.alertService.error(error); this.cdr.detectChanges(); }
                });
        }
    }

    ngOnDestroy() {
        if (this.loadTimeoutId) {
            window.clearTimeout(this.loadTimeoutId);
            this.loadTimeoutId = undefined;
        }
    }

    get f() { return this.form.controls; }

    onSubmit() {
        this.submitted = true;
        this.cdr.detectChanges();
        this.alertService.clear();

        if (this.form.invalid) return;

        this.submitting = true;
        this.cdr.detectChanges();

        const saveAccount = this.isAddMode
            ? () => this.accountService.create(this.form.value)
            : () => this.accountService.update(this.id!, this.form.value);
        const message = this.isAddMode ? 'Account created' : 'Account updated';

        saveAccount()
            .pipe(first())
            .subscribe({
                next: () => {
                    this.alertService.success(message, { keepAfterRouteChange: true });
                    this.router.navigateByUrl('/admin/accounts');
                },
                error: error => {
                    this.alertService.error(error);
                    this.submitting = false;
                    this.cdr.detectChanges();
                }
            });
    }
}

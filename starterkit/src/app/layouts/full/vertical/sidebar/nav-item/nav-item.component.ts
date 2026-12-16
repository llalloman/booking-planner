import { ChangeDetectionStrategy, Component, ElementRef, Input, OnChanges, ViewChild, effect } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from 'src/app/material.module';
import { NavService } from '../../../../../services/nav.service';
import { NavItem } from './nav-item';

let nextSubmenuId = 0;

@Component({
  selector: 'app-nav-item',
  imports: [RouterModule, TranslateModule, TablerIconsModule, MaterialModule],
  templateUrl: './nav-item.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class AppNavItemComponent implements OnChanges {
  readonly submenuId = `nav-submenu-${++nextSubmenuId}`;
  @Input({ required: true }) item!: NavItem;
  @Input() depth = 0;
  @ViewChild('submenuButton', { read: ElementRef }) private submenuButton?: ElementRef<HTMLButtonElement>;
  expanded = false;

  constructor(private readonly navService: NavService) {
    effect(() => {
      const url = this.navService.currentUrl();
      if (url && !this.item?.disabled && this.item?.children?.length && this.item.route && this.isActiveRoute(url, this.item.route)) { this.expanded = true; }
    });
  }

  ngOnChanges(): void {
    if (this.item.disabled) {
      this.expanded = false;
      return;
    }
    const url = this.navService.currentUrl();
    if (this.item.children?.length && this.item.route && url) {
      this.expanded = this.isActiveRoute(url, this.item.route);
    } else {
      this.expanded = false;
    }
  }

  private isActiveRoute(url: string, route: string): boolean {
    const path = url.split(/[?#]/, 1)[0].replace(/\/$/, '');
    const section = route.replace(/\/$/, '');
    return path === section || path.startsWith(section + '/');
  }

  toggle(): void {
    if (!this.item.disabled && this.item.children?.length) {
      this.expanded = !this.expanded;
    }
  }

  cerrarConEscape(event: Event): void {
    if (!this.expanded || this.item.disabled) { return; }
    event.preventDefault();
    event.stopPropagation();
    this.expanded = false;
    this.submenuButton?.nativeElement.focus();
  }
}
